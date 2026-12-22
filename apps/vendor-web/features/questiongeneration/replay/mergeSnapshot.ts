import type {
  QuestionGenerationLiveCheck,
  QuestionGenerationLiveItem,
} from "@pte/api-client";
import { settleOutcome } from "./outcome";
import { writesOf } from "./resumedRun";
import { lastOf, newCheck, newItem, newMedia, newPrompt, newReview, newWrite, rankOf, replaceAt, stepKey } from "./steps";
import type {
  ItemScript,
  MediaStep,
  ReviewStep,
  Script,
  ScriptContext,
  ScriptStep,
  WriteStep,
} from "./scriptTypes";

/**
 * What a snapshot of one question says about its steps. A snapshot is the state at one moment, not a history, so
 * the steps are inferred from what it holds (G = the writer's calls, R = the reviewer's calls):
 *
 * | Situation                                                          | Steps inferred                              |
 * |--------------------------------------------------------------------|---------------------------------------------|
 * | the server sends its round (a newer server)                         | that round, whatever G says                 |
 * | G is null and nothing else is known                                | none: the question has not begun            |
 * | G = 1, checks hold the PROMPT                                      | round 1: prompt, write, the checks in order |
 * | a review (verdict or reviewer text) is present                     | the review of that round                    |
 * | round > 1 and the checks hold nothing after PROMPT or WRITE, with  | the draft and review belong to the round    |
 * | a draft of an earlier round                                        | before; the new round has prompt and write  |
 * | round > 1 and the checks hold JSON or later                        | the draft belongs to the current round      |
 * | rounds before the ones above have no data of their own             | one "previousRounds" step (a count)         |
 * | an audio or image reference is present                             | the media step of the current round         |
 * | the stage is READY and the job does not save its questions         | the outcome READY                           |
 *
 * The text of rounds before the current one is gone from a snapshot, so those rounds cannot be replayed.
 */
const TEXT_CHECKS: readonly string[] = ["PROMPT", "WRITE"];
const REVIEW_CHECKS: readonly string[] = ["REVIEW_PROMPT", "REVIEW_WRITE", "REVIEW_VERDICT"];

function snapshotSteps(live: QuestionGenerationLiveItem, knownRound: number | null, roundBase = 0): ScriptStep[] {
  const checks = live.checks ?? [];
  const writer = live.generator;
  if (!writer && checks.length === 0 && !live.draft && !live.review) return [];
  // G counts every call of the writer, retries and the fallback model included, so it can run ahead of the round.
  // A script that has already seen as many writes as G says knows the round better than G does.
  // A resumed run counts its rounds from 1 again: they follow the rounds of the earlier runs (roundBase).
  // The round the server counts is exact; the writer's calls are only a guess, run ahead by every JSON retry.
  const serverRound = live.round !== undefined && live.round > 0 ? live.round : null;
  const runRound = knownRound === null ? Math.max(writer?.attempt ?? 1, live.draft?.attempt ?? 1, 1) : null;
  const round = serverRound !== null ? roundBase + serverRound : knownRound ?? roundBase + (runRound ?? 1);
  const afterWrite = checks.some((check) => !TEXT_CHECKS.includes(check.step));
  const draftAttempt = live.draft ? roundBase + live.draft.attempt : null;
  const older = round > 1 && !afterWrite && draftAttempt !== null && draftAttempt < round;
  const draftRound = older ? draftAttempt ?? round - 1 : round;
  // A newer server names the round the reviewer's latest text was written in: an earlier round's review is kept as
  // that round's, so the review that sent the draft back is still shown after a reload, whatever the current round
  // is doing. An older server leaves the guess from the reviewer's calls.
  const reviewerRound = live.reviewer?.round ? roundBase + live.reviewer.round : null;
  const pastReviewRound = reviewerRound !== null && reviewerRound < round ? reviewerRound : null;
  const steps: ScriptStep[] = [];

  if (draftRound - roundBase > 1) {
    steps.push({ key: stepKey("previousRounds", 0), kind: "previousRounds", round: 0, rounds: draftRound - 1 });
  }
  if (older) steps.push({ ...newWrite(draftRound, 1), draft: live.draft ?? null });
  // A newer server keeps the review that sent the draft back on its own, with the checks naming its criteria: it is
  // used first. Else the reviewer's text of an earlier round stands for it; an older server leaves the guess.
  const kept = live.pastReview;
  const keptRound = kept ? roundBase + kept.round : null;
  if (kept && keptRound !== null && keptRound < round) {
    steps.push({
      ...newReview(keptRound, 1),
      model: kept.model,
      text: kept.text,
      verdict: kept.verdict?.kind === "CONTENT" ? kept.verdict : null,
      checks: Object.fromEntries((kept.checks ?? []).map((check) => [check.step, check])),
    });
  } else if (pastReviewRound !== null) {
    steps.push(reviewStep(live, pastReviewRound, true, false, roundBase));
  } else if (older && reviewerRound === null) {
    steps.push(reviewStep(live, draftRound, live.reviewer?.attempt === draftRound, true, roundBase));
  }
  const promptCheck = checks.find((check) => check.step === "PROMPT") ?? null;
  steps.push(newPrompt(round, promptCheck));
  steps.push({
    ...newWrite(round, 1),
    model: writer?.model ?? "",
    text: writer?.text ?? "",
    thinking: writer?.thinking ?? "",
    thinkingChars: writer?.thinkingChars ?? 0,
    draft: older ? null : live.draft ?? null,
    check: checks.find((check) => check.step === "WRITE") ?? null,
  });
  if (older) return byRank(steps);

  for (const check of checks) {
    if (!TEXT_CHECKS.includes(check.step) && !REVIEW_CHECKS.includes(check.step)) {
      steps.push(newCheck(round, check));
    }
  }
  // The reviewer's text and verdict are this round's unless they were written in an earlier one.
  const ownReview = pastReviewRound === null;
  const hasReview =
    (ownReview && ((live.reviewer?.text ?? "") !== "" || live.review?.kind === "CONTENT")) ||
    checks.some((check) => REVIEW_CHECKS.includes(check.step));
  if (hasReview) steps.push(reviewStep(live, round, ownReview, true, roundBase));
  if (live.audioRef || live.imageRef || live.review?.kind === "IMAGE") {
    steps.push({
      ...newMedia(round),
      audioRef: live.audioRef,
      imageRef: live.imageRef,
      imageReview: live.review?.kind === "IMAGE" ? live.review : null,
    });
  }
  return byRank(steps);
}

/** The steps in script order; a sort is stable, so steps of one rank keep the order they were made in. */
const byRank = (steps: ScriptStep[]): ScriptStep[] => [...steps].sort((left, right) => rankOf(left) - rankOf(right));

/**
 * A review step from the snapshot. `ownText` gives it the reviewer's text and verdict (the verdict only when it was
 * reported in this round); `ownChecks` the review checks of the snapshot, which are the current round's (a review of
 * an earlier round has lost its own).
 */
function reviewStep(
  live: QuestionGenerationLiveItem,
  round: number,
  ownText: boolean,
  ownChecks: boolean,
  roundBase: number,
): ReviewStep {
  // A newer server names the round of its verdict: an earlier round's verdict is not the running review's.
  const verdictHere = !live.reviewRound || roundBase + live.reviewRound === round;
  const reviewer = live.reviewer;
  const checks: Record<string, QuestionGenerationLiveCheck> = {};
  for (const check of ownChecks ? live.checks ?? [] : []) {
    if (REVIEW_CHECKS.includes(check.step)) checks[check.step] = check;
  }
  return {
    ...newReview(round, 1),
    model: ownText ? reviewer?.model ?? "" : "",
    text: ownText ? reviewer?.text ?? "" : "",
    thinking: ownText ? reviewer?.thinking ?? "" : "",
    thinkingChars: ownText ? reviewer?.thinkingChars ?? 0 : 0,
    verdict: ownText && verdictHere && live.review?.kind === "CONTENT" ? live.review : null,
    checks,
  };
}

/** A longer text that starts with the old one replaces it; anything else keeps the old: text only grows. */
const grown = (old: string, next: string): string =>
  next.length > old.length && next.startsWith(old) ? next : old;

function refreshWrite(old: WriteStep, from: WriteStep): WriteStep {
  return {
    ...old,
    model: old.model || from.model,
    text: grown(old.text, from.text),
    thinking: from.thinkingChars > old.thinkingChars ? from.thinking : old.thinking,
    thinkingChars: Math.max(old.thinkingChars, from.thinkingChars),
    draft: old.draft ?? from.draft,
    check: old.check ?? from.check,
  };
}

function refreshReview(old: ReviewStep, from: ReviewStep): ReviewStep {
  return {
    ...old,
    model: old.model || from.model,
    text: grown(old.text, from.text),
    thinking: from.thinkingChars > old.thinkingChars ? from.thinking : old.thinking,
    thinkingChars: Math.max(old.thinkingChars, from.thinkingChars),
    verdict: old.verdict ?? from.verdict,
    checks: { ...from.checks, ...old.checks },
  };
}

function refreshMedia(old: MediaStep, from: MediaStep): MediaStep {
  return {
    ...old,
    audioRef: old.audioRef ?? from.audioRef,
    imageRef: old.imageRef ?? from.imageRef,
    imageReview: old.imageReview ?? from.imageReview,
  };
}

/** Folds one inferred step into a question's script: it fills what is missing and never rewrites what is there. */
function mergeStep(item: ItemScript, step: ScriptStep): ItemScript {
  const slot = (() => {
    // A write or review is matched to the latest one of its round, whatever its attempt number.
    if (step.kind === "write" || step.kind === "review") return lastOf(item.steps, step.kind, step.round);
    const at = item.steps.findIndex((existing) => existing.key === step.key);
    return at >= 0 ? { step: item.steps[at] as ScriptStep, at } : null;
  })();
  if (slot) {
    const old = slot.step;
    let refreshed: ScriptStep = old;
    if (old.kind === "write" && step.kind === "write") refreshed = refreshWrite(old, step);
    else if (old.kind === "review" && step.kind === "review") refreshed = refreshReview(old, step);
    else if (old.kind === "media" && step.kind === "media") refreshed = refreshMedia(old, step);
    else if (old.kind === "prompt" && step.kind === "prompt") refreshed = { ...old, check: old.check ?? step.check };
    else if (old.kind === "check" && step.kind === "check") refreshed = step;
    else if (old.kind === "previousRounds" && step.kind === "previousRounds") {
      refreshed = { ...old, rounds: Math.max(old.rounds, step.rounds) };
    }
    return { ...item, steps: replaceAt(item.steps, slot.at, refreshed) };
  }
  const last = item.steps.at(-1);
  // Appended at the end only; a step that would fall before one already there is a past the script has moved on from.
  if (last && rankOf(step) < rankOf(last)) return item;
  return { ...item, steps: [...item.steps, step], round: Math.max(item.round, step.round) };
}

/**
 * The script after a snapshot of the stream (on connecting, and again when the connection is reopened). It never
 * resets what the script already holds: missing steps are appended, existing ones only fill in what they lack.
 */
export function mergeSnapshot(
  script: Script,
  items: readonly QuestionGenerationLiveItem[],
  context: ScriptContext,
): Script {
  let result = script;
  for (const live of items) {
    const base = result.items[live.index] ?? newItem(live.index);
    if (base.ended) continue;
    // A resumed run counts from 1 again: only what this run has written is compared with the snapshot.
    const runBase = base.runBase ?? { round: 0, writes: 0 };
    const writes = writesOf(base) - runBase.writes;
    const calls = live.generator?.attempt ?? 0;
    // A snapshot that counts fewer writer calls than the script has seen is older than the script: nothing in it is new.
    if (calls > 0 && calls < writes) continue;
    const knownRound = base.round > runBase.round && calls <= writes ? base.round : null;
    const merged = snapshotSteps(live, knownRound, runBase.round).reduce(mergeStep, base);
    result = { ...result, items: { ...result.items, [live.index]: merged } };
    if (live.stage === "READY" && !context.saveQuestions) {
      result = settleOutcome(result, live.index, "READY", "feed-ready");
    }
  }
  return result;
}
