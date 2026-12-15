import { describe, expect, it } from "vitest";
import {
  isQuestionPlayed,
  marksOf,
  playheadOf,
  restoreMarks,
  tick,
  unshownQuestionIds,
  applyRecord,
  type ReplayState,
} from "../../../../../../features/questiongeneration/replay/store";
import { finishOnServer, record, runningPage } from "./storeHelpers";

const playFor = (state: ReplayState, totalMs: number): ReplayState => {
  let current = state;
  for (let elapsed = 0; elapsed < totalMs; elapsed += 100) current = tick(current, 100);
  return current;
};

const withQuestion = (state: ReplayState, jobId: string): ReplayState => {
  const ended = state.jobs[jobId]?.record;
  if (!ended) return state;
  const items = ended.items.map((item) => ({ ...item, questionPublicId: `q-${jobId}-${item.index}` }));
  return applyRecord(state, jobId, { ...ended, items });
};

describe("the replay store: marks kept across a reload", () => {
  it("puts a question back on the step it stood at once its script is read again", () => {
    const played = playFor(runningPage(["a"], 1), 3_000);
    const before = playheadOf(played, "a", 0);
    const marks = marksOf(played, ["a"]);
    const reloaded = tick(restoreMarks(runningPage(["a"], 1), marks), 0);
    expect(playheadOf(reloaded, "a", 0).step).toBe(before.step);
    expect(reloaded.marks?.["a:0"]).toBeUndefined();
  });

  it("keeps a mark whose question has no script yet", () => {
    const state = restoreMarks(runningPage(["a"], 1), { "b:0": { key: "write:1:0:", rank: 12, charMilli: 0 } });
    expect(tick(state, 0).marks?.["b:0"]).toBeDefined();
  });
});

describe("the replay store: what a cancel discards", () => {
  it("names the saved questions the screen has not shown saved yet", () => {
    const state = withQuestion(finishOnServer(runningPage(["a"], 1), "a"), "a");
    expect(isQuestionPlayed(state, "a", 0)).toBe(false);
    expect(unshownQuestionIds(state, ["a"])).toEqual(["q-a-0"]);
  });

  it("keeps a question the screen has shown to its end", () => {
    const state = playFor(withQuestion(finishOnServer(runningPage(["a"], 1), "a"), "a"), 120_000);
    expect(unshownQuestionIds(state, ["a"])).toEqual([]);
  });

  it("has nothing to discard for a job without saved questions", () => {
    const state = applyRecord(runningPage(["a"], 1), "a", record("a", "RUNNING", ["GENERATING"]));
    expect(unshownQuestionIds(state, ["a"])).toEqual([]);
  });
});
