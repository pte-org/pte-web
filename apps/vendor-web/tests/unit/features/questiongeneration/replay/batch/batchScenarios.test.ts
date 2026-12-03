import { describe, expect, it } from "vitest";
import { playheadOf } from "../../../../../../features/questiongeneration/replay/store";
import { questionsOf } from "./batchInvariants";
import { runBatch, unplayedQuestions, type BatchScenario } from "./runBatch";
import { pausedAndResumedJob, sequentialJob, waitingJob } from "./serverJobs";

const LONG_MS = 150_000;
const CONTINUE_AFTER_MS = 400;

/** Runs a scenario and expects no invariant broken and every question played to its end. */
function expectClean(scenario: BatchScenario): ReturnType<typeof runBatch> {
  const run = runBatch(scenario);
  expect(run.violations.slice(0, 5)).toEqual([]);
  expect(unplayedQuestions(run.state)).toEqual([]);
  return run;
}

const threeJobs = (questions = 2) => ["a", "b", "c"].map((jobId) => sequentialJob(jobId, questions));

/** The bugs met on 2026-12-03, one scenario each: they must stay fixed. */
describe("batch replay: the bugs of 2026-12-03", () => {
  it("1. pause after each step survives opening other questions", () => {
    const choices: boolean[] = [];
    expectClean({
      name: "pause-survives-switching",
      capacity: 3,
      jobs: threeJobs(),
      pauseEachStep: true,
      continueHeldAfterMs: CONTINUE_AFTER_MS,
      durationMs: LONG_MS,
      actions: [
        { atMs: 500, kind: "open", jobId: "a", index: 0 },
        { atMs: 1_500, kind: "open", jobId: "b", index: 0 },
        { atMs: 3_000, kind: "open", jobId: "a", index: 1 },
        { atMs: 4_000, kind: "open", jobId: "c", index: 0 },
      ],
      observe: (state) => choices.push(state.pace.pauseEachStep),
    });
    expect(choices.every(Boolean)).toBe(true);
  });

  it("2. waits for Continue only at the end of a stage (several checks are one stage)", () => {
    let holds = 0;
    let wasHeld = false;
    expectClean({
      name: "held-at-stage-end",
      capacity: 1,
      jobs: [sequentialJob("a", 1)],
      pauseEachStep: true,
      continueHeldAfterMs: CONTINUE_AFTER_MS,
      durationMs: LONG_MS,
      actions: [{ atMs: 0, kind: "open", jobId: "a", index: 0 }],
      observe: (state) => {
        const held = questionsOf(state).some(({ frame }) => frame.held);
        if (held && !wasHeld) holds++;
        wasHeld = held;
      },
    });
    // Writing, checks, review: one stop at the end of each, not one per check.
    expect(holds).toBeGreaterThanOrEqual(3);
    expect(holds).toBeLessThanOrEqual(5);
  });

  it("3. the step bar never loses a done box, with the pause turned on and off midway", () => {
    expectClean({
      name: "step-bar-never-regresses",
      capacity: 3,
      jobs: threeJobs(),
      continueHeldAfterMs: CONTINUE_AFTER_MS,
      durationMs: LONG_MS,
      actions: [
        { atMs: 800, kind: "pauseEachStep", on: true },
        { atMs: 6_000, kind: "pauseEachStep", on: false },
        { atMs: 9_000, kind: "pauseEachStep", on: true },
      ],
    });
  });

  it("4. nothing moves while a question waits for Continue", () => {
    const frozen: string[] = [];
    const lastHeld = new Map<string, number>();
    const run = runBatch({
      name: "nothing-moves-while-held",
      capacity: 2,
      jobs: [sequentialJob("a", 1), sequentialJob("b", 1)],
      pauseEachStep: true,
      durationMs: 30_000,
      observe: (state) => {
        for (const { jobId, index, frame } of questionsOf(state)) {
          const key = `${jobId}:${index}`;
          const at = playheadOf(state, jobId, index).charMilli + playheadOf(state, jobId, index).step * 1e9;
          if (frame.held && lastHeld.has(key) && lastHeld.get(key) !== at) frozen.push(key);
          if (frame.held) lastHeld.set(key, at);
          else lastHeld.delete(key);
        }
      },
    });
    expect(run.violations.slice(0, 5)).toEqual([]);
    expect(frozen).toEqual([]);
    expect(questionsOf(run.state).every(({ frame }) => frame.held)).toBe(true);
  });

  it("5. opening questions back and forth never empties or restarts what was shown", () => {
    const actions = Array.from({ length: 30 }, (_, step) => ({
      atMs: 300 + step * 400,
      kind: "open" as const,
      jobId: ["a", "b", "c"][step % 3] ?? "a",
      index: step % 2,
    }));
    expectClean({ name: "switching-keeps-data", capacity: 3, jobs: threeJobs(), durationMs: LONG_MS, actions });
  });

  it("6. lanes and questions nobody opens play on by themselves", () => {
    let unopenedMoved = false;
    expectClean({
      name: "unopened-play-on",
      capacity: 3,
      jobs: threeJobs(),
      durationMs: LONG_MS,
      actions: [{ atMs: 0, kind: "open", jobId: "a", index: 0 }],
      observe: (state) => {
        if (playheadOf(state, "c", 1).step > 0) unopenedMoved = true;
      },
    });
    expect(unopenedMoved).toBe(true);
  });

  it("7. never more lanes than the batch runs at once", () => {
    const jobs = [
      sequentialJob("a", 1),
      sequentialJob("b", 1),
      sequentialJob("c", 1),
      waitingJob("d", 1, 3_500),
      waitingJob("e", 1, 4_000),
    ];
    const run = expectClean({ name: "lanes-within-capacity", capacity: 3, jobs, durationMs: LONG_MS });
    expect(run.mostLanes).toBe(3);
    expect(run.state.slots.played).toEqual(["a", "b", "c", "d", "e"]);
  });
});

describe("batch replay: whole batches", () => {
  it("three lanes of two questions each, at a faster pace from midway", () => {
    expectClean({
      name: "three-lanes",
      capacity: 3,
      jobs: threeJobs(),
      durationMs: LONG_MS,
      actions: [{ atMs: 2_000, kind: "speed", charsPerSecond: 60 }],
    });
  });

  it("a server far ahead of the replay: the record says done before the stream has sent anything", () => {
    const jobs = ["a", "b"].map((jobId) => sequentialJob(jobId, 2, { doneAtMs: 50 }));
    expectClean({ name: "server-ahead", capacity: 2, jobs, durationMs: LONG_MS });
  });

  it("a job the server finished before it got a lane is still replayed in full, after the lane frees", () => {
    let waitedForLane = true;
    let aPlayed = false;
    expectClean({
      name: "finished-before-lane",
      capacity: 1,
      jobs: [sequentialJob("a", 2), sequentialJob("b", 1)],
      durationMs: LONG_MS,
      observe: (state) => {
        aPlayed ||= state.slots.played.includes("a");
        if (!aPlayed && playheadOf(state, "b", 0).step > 0) waitedForLane = false;
      },
    });
    expect(waitedForLane).toBe(true);
  });

  it("a batch paused midway and resumed", () => {
    expectClean({
      name: "paused-and-resumed",
      capacity: 2,
      jobs: [pausedAndResumedJob("a"), sequentialJob("b", 1)],
      durationMs: LONG_MS,
      actions: [{ atMs: 200, kind: "open", jobId: "a", index: 0 }],
    });
  });

  it("a connection that drops and comes back keeps what had arrived", () => {
    expectClean({
      name: "connection-drop",
      capacity: 2,
      jobs: threeJobs(1),
      durationMs: LONG_MS,
      actions: [
        { atMs: 1_000, kind: "drop", jobId: "a" },
        { atMs: 1_200, kind: "open", jobId: "a", index: 0 },
      ],
    });
  });
});
