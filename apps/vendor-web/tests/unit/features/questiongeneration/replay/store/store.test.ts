import { describe, expect, it } from "vitest";
import {
  applyEvent,
  applyRecord,
  follow,
  frameOfQuestion,
  initialReplayState,
  isJobPlayed,
  laneOf,
  lanesOf,
  openIndexOf,
  playheadOf,
  release,
  setConnection,
  setContext,
  setFocus,
  tick,
  type ReplayState,
} from "../../../../../../features/questiongeneration/replay/store";
import { CONTEXT } from "../playHelpers";
import { feed, finishOnServer, PACE, questionEvents, record, runningPage } from "./storeHelpers";

const playFor = (state: ReplayState, totalMs: number, step = 100): ReplayState => {
  let current = state;
  for (let elapsed = 0; elapsed < totalMs; elapsed += step) current = tick(current, step);
  return current;
};

describe("the replay store: jobs", () => {
  it("builds the script and the items from the stream, and a snapshot opens the connection", () => {
    const state = runningPage(["a"], 3);
    expect(state.jobs.a?.script.items[0]?.steps.length).toBeGreaterThan(0);
    expect(state.jobs.a?.items[0]).toBeDefined();
    const opened = applyEvent(state, "a", { type: "snapshot", items: [], finished: false });
    expect(opened.jobs.a?.connection).toBe("open");
  });

  it("adds how a question ended only once the stream has delivered everything before it", () => {
    let state = runningPage(["a"], 3);
    state = applyRecord(state, "a", record("a", "COMPLETED", ["SAVED"]));
    expect(state.jobs.a?.script.items[0]?.ended).toBe(false);
    state = finishOnServer(state, "a");
    expect(state.jobs.a?.script.items[0]?.ended).toBe(true);
  });

  it("keeps the same state when a record or a context is given again", () => {
    const state = runningPage(["a"], 3);
    expect(setContext(state, "a", CONTEXT)).toBe(state);
    const sameRecord = state.jobs.a?.record;
    expect(sameRecord).toBeDefined();
    if (sameRecord) expect(applyRecord(state, "a", sameRecord)).toBe(state);
  });
});

describe("the replay store: one clock for every question", () => {
  it("moves every job holding a lane, on screen or not, and never moves a playhead back", () => {
    let state = runningPage(["a", "b"], 3);
    let before = { a: playheadOf(state, "a", 0), b: playheadOf(state, "b", 0) };
    for (let round = 0; round < 50; round++) {
      state = tick(state, 100);
      const after = { a: playheadOf(state, "a", 0), b: playheadOf(state, "b", 0) };
      for (const jobId of ["a", "b"] as const) {
        expect(after[jobId].step).toBeGreaterThanOrEqual(before[jobId].step);
        if (after[jobId].step === before[jobId].step) {
          expect(after[jobId].charMilli).toBeGreaterThanOrEqual(before[jobId].charMilli);
        }
      }
      before = after;
    }
    expect(playheadOf(state, "a", 0).step).toBeGreaterThan(0);
    expect(playheadOf(state, "b", 0)).toEqual(playheadOf(state, "a", 0));
  });

  it("plays the same whichever question is on screen", () => {
    const page = runningPage(["a", "b"], 3);
    const watchingA = playFor(setFocus(page, { jobId: "a", index: 0 }), 3_000);
    const watchingB = playFor(setFocus(page, { jobId: "b", index: 0 }), 3_000);
    expect(watchingA.playheads).toEqual(watchingB.playheads);
  });

  it("returns the same state when nothing can move", () => {
    const empty = initialReplayState(PACE, 3);
    expect(tick(empty, 100)).toBe(empty);
    const page = runningPage(["a"], 3);
    expect(tick(page, 0)).toBe(page);
  });

  it("holds each question at the end of a stage until its own Continue", () => {
    let state = playFor(runningPage(["a", "b"], 3, true), 30_000);
    expect(laneOf(state, "a")).toMatchObject({ held: true, done: false });
    const stuck = playheadOf(state, "a", 0);
    expect(playFor(state, 5_000).playheads).toEqual(state.playheads);

    state = playFor(release(state, "a", 0), 2_000);
    expect(playheadOf(state, "a", 0).step).toBeGreaterThan(stuck.step);
    expect(playheadOf(state, "b", 0)).toEqual(stuck);
  });
});

describe("the replay store: lanes", () => {
  it("hands out as many lanes as the batch runs at once, in run order", () => {
    const state = runningPage(["a", "b", "c"], 2);
    expect(state.slots.active).toEqual(["a", "b"]);
    expect(lanesOf(state).map((lane) => lane.jobId)).toEqual(["a", "b"]);
    expect(playheadOf(playFor(state, 2_000), "c", 0).step).toBe(0);
  });

  it("gives a lane to the next job only once a replay is over, and never takes a played job back", () => {
    let state = finishOnServer(runningPage(["a", "b", "c"], 2), "a");
    expect(state.slots.active).toEqual(["a", "b"]);
    state = playFor(state, 120_000);
    expect(isJobPlayed(state, "a")).toBe(true);
    expect(state.slots.active).toEqual(["b", "c"]);
    expect(state.slots.played).toEqual(["a"]);
    expect(follow(state, ["a", "b", "c"]).slots.active).toEqual(["b", "c"]);
  });

  it("lets a job the server ended go once its stream is read and holds nothing to replay", () => {
    // Opened again long after the job ended: the server no longer holds its run, so nothing comes to replay.
    let state = initialReplayState(PACE, 1);
    state = applyRecord(setContext(state, "a", CONTEXT), "a", record("a", "FAILED", ["FAILED"]));
    state = feed(applyRecord(setContext(state, "b", CONTEXT), "b", record("b", "RUNNING", ["GENERATING"])), "b",
      questionEvents(0));
    state = follow(state, ["a", "b"]);
    expect(state.slots.active).toEqual(["a"]);
    // While its stream is still being read, the job keeps its lane: the run may yet arrive.
    expect(isJobPlayed(state, "a")).toBe(false);

    state = setConnection(state, "a", "closed");
    expect(isJobPlayed(state, "a")).toBe(true);
    expect(state.slots.played).toContain("a");
    expect(state.slots.active).toEqual(["b"]);
  });

  it("keeps a job that has not run yet out of the lanes", () => {
    let state = initialReplayState(PACE, 3);
    state = applyRecord(setContext(state, "q", CONTEXT), "q", record("q", "QUEUED", ["QUEUED"]));
    state = follow(state, ["q"]);
    expect(state.slots.active).toEqual([]);
    state = applyRecord(state, "q", record("q", "RUNNING", ["GENERATING"]));
    expect(state.slots.active).toEqual(["q"]);
  });
});

describe("the replay store: what the screen reads", () => {
  it("opens a job on its first question still playing", () => {
    const state = feed(runningPage(["a"], 3), "a", questionEvents(1));
    expect(openIndexOf(state, "a")).toBe(0);
    expect(openIndexOf(initialReplayState(PACE, 1), "a")).toBeNull();
  });

  it("has no frame before the task type is known", () => {
    let state = initialReplayState(PACE, 3);
    state = feed(applyRecord(state, "a", record("a", "RUNNING", ["GENERATING"])), "a", questionEvents(0));
    expect(frameOfQuestion(state, "a", 0)).toBeNull();
    expect(frameOfQuestion(setContext(state, "a", CONTEXT), "a", 0)?.stepIndex).toBe(0);
  });
});
