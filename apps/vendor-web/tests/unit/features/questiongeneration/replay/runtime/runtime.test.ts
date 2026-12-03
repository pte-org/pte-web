import { describe, expect, it } from "vitest";
import type { QuestionGenerationLiveEvent } from "@pte/api-client";
import {
  createReplayStore,
  startReplayClock,
  startStreamManager,
  type FrameScheduler,
  type StreamTimers,
} from "../../../../../../features/questiongeneration/replay/runtime";
import {
  applyRecord,
  follow,
  initialReplayState,
  playheadOf,
  release,
  setFocus,
} from "../../../../../../features/questiongeneration/replay/store";
import { PACE, record, runningPage } from "../store/storeHelpers";

/** Frames that run only when the test says so, 16 ms apart. */
function fakeFrames(): FrameScheduler & { run: (count: number) => void; pending: () => number } {
  let now = 0;
  let next = 1;
  const queued = new Map<number, () => void>();
  return {
    request: (callback) => {
      queued.set(next, callback);
      return next++;
    },
    cancel: (handle) => queued.delete(handle),
    now: () => now,
    run: (count) => {
      for (let frame = 0; frame < count; frame++) {
        now += 16;
        const callbacks = [...queued.values()];
        queued.clear();
        callbacks.forEach((callback) => callback());
      }
    },
    pending: () => queued.size,
  };
}

describe("the replay clock", () => {
  it("moves every playing question and stops when nothing moves, until the store changes", () => {
    const store = createReplayStore(runningPage(["a", "b"], 3, true));
    const frames = fakeFrames();
    const stop = startReplayClock(store, frames);

    frames.run(100);
    expect(playheadOf(store.getState(), "a", 0).step).toBeGreaterThan(0);
    expect(playheadOf(store.getState(), "b", 0)).toEqual(playheadOf(store.getState(), "a", 0));

    frames.run(3_000);
    expect(frames.pending()).toBe(0);
    const held = playheadOf(store.getState(), "a", 0);

    store.dispatch((state) => release(state, "a", 0));
    expect(frames.pending()).toBe(1);
    frames.run(200);
    expect(playheadOf(store.getState(), "a", 0).step).toBeGreaterThan(held.step);

    stop();
    expect(frames.pending()).toBe(0);
  });

  it("does not care which question is on screen", () => {
    const store = createReplayStore(runningPage(["a", "b"], 3));
    const frames = fakeFrames();
    startReplayClock(store, frames);
    frames.run(20);
    const before = store.getState().playheads;
    store.dispatch((state) => setFocus(state, { jobId: "b", index: 0 }));
    expect(store.getState().playheads).toBe(before);
  });
});

interface FakeStream {
  jobId: string;
  signal: AbortSignal;
  send: (event: QuestionGenerationLiveEvent) => void;
  close: () => void;
}

function fakeServer() {
  const streams: FakeStream[] = [];
  const follow = (jobId: string, onEvent: (event: QuestionGenerationLiveEvent) => void, signal: AbortSignal) =>
    new Promise<void>((resolve) => {
      streams.push({ jobId, signal, send: onEvent, close: resolve });
      signal.addEventListener("abort", () => resolve());
    });
  const open = () => streams.filter((stream) => !stream.signal.aborted);
  return { streams, follow, open };
}

function fakeTimers(): StreamTimers & { fire: () => void } {
  const waiting: (() => void)[] = [];
  return {
    set: (callback) => waiting.push(callback),
    clear: () => undefined,
    fire: () => waiting.splice(0).forEach((callback) => callback()),
  };
}

const settle = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("the stream manager", () => {
  it("opens one stream per followed job once its record is known, and closes the ones no longer followed", () => {
    const store = createReplayStore(initialReplayState(PACE, 3));
    const server = fakeServer();
    startStreamManager(store, server.follow, 2_000, fakeTimers());

    store.dispatch((state) => follow(state, ["a", "b"]));
    expect(server.open()).toHaveLength(0);
    store.dispatch((state) => applyRecord(state, "a", record("a", "RUNNING", ["GENERATING"])));
    store.dispatch((state) => applyRecord(state, "b", record("b", "RUNNING", ["GENERATING"])));
    store.dispatch((state) => applyRecord(state, "a", record("a", "RUNNING", ["REVIEWING"])));
    expect(server.open().map((stream) => stream.jobId)).toEqual(["a", "b"]);

    store.dispatch((state) => follow(state, ["b"]));
    expect(server.open().map((stream) => stream.jobId)).toEqual(["b"]);
  });

  it("opens a dropped stream again after the delay, and reads a finished job once", async () => {
    const store = createReplayStore(follow(initialReplayState(PACE, 3), ["a"]));
    const server = fakeServer();
    const timers = fakeTimers();
    startStreamManager(store, server.follow, 2_000, timers);
    store.dispatch((state) => applyRecord(state, "a", record("a", "RUNNING", ["GENERATING"])));

    server.open()[0]?.send({ type: "snapshot", items: [], finished: false });
    expect(store.getState().jobs.a?.connection).toBe("open");
    server.open()[0]?.close();
    await settle();
    expect(store.getState().jobs.a?.connection).toBe("reconnecting");
    timers.fire();
    expect(server.streams).toHaveLength(2);

    store.dispatch((state) => applyRecord(state, "a", record("a", "COMPLETED", ["SAVED"])));
    expect(server.open()).toHaveLength(1);
    server.open()[0]?.close();
    await settle();
    expect(store.getState().jobs.a?.connection).toBe("closed");
    timers.fire();
    expect(server.streams).toHaveLength(3);
  });

  it("closes every stream when the page is left", () => {
    const store = createReplayStore(follow(initialReplayState(PACE, 3), ["a"]));
    const server = fakeServer();
    const stop = startStreamManager(store, server.follow, 2_000, fakeTimers());
    store.dispatch((state) => applyRecord(state, "a", record("a", "RUNNING", ["GENERATING"])));
    stop();
    expect(server.open()).toHaveLength(0);
  });
});
