import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { readBatchReplay, writeBatchReplay } from "../../../../features/batchgeneration/utils/replayMemory";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The tests run in Node: a small in-memory localStorage stands in for the browser's. */
beforeAll(() => {
  const values = new Map<string, string>();
  const storage = {
    getItem: (key: string): string | null => values.get(key) ?? null,
    setItem: (key: string, value: string): void => void values.set(key, value),
    removeItem: (key: string): void => void values.delete(key),
    clear: (): void => values.clear(),
  };
  Object.assign(globalThis, { window: { localStorage: storage } });
});

describe("the batch replay kept across a reload or another tab", () => {
  beforeEach(() => window.localStorage.clear());

  it("reads back what was saved and forgets it on null", () => {
    const saved = {
      watched: ["a"],
      focusedId: "a",
      paused: true,
      marks: { "a:0": { key: "k", rank: 3, charMilli: 10 } },
      savedAt: Date.now(),
    };
    writeBatchReplay("b-1", saved);
    expect(readBatchReplay("b-1")).toEqual(saved);
    writeBatchReplay("b-1", null);
    expect(readBatchReplay("b-1")).toBeNull();
  });

  it("drops what cannot be read", () => {
    window.localStorage.setItem("pte.batchReplay.b-1", "{not json");
    expect(readBatchReplay("b-1")).toBeNull();
    const savedAt = Date.now();
    window.localStorage.setItem("pte.batchReplay.b-1", JSON.stringify({ watched: ["a"], marks: { x: { key: 1 } }, savedAt }));
    expect(readBatchReplay("b-1")).toEqual({ watched: ["a"], focusedId: null, paused: false, marks: {}, savedAt });
  });

  it("forgets a replay left for more than a day", () => {
    window.localStorage.setItem("pte.batchReplay.b-1",
      JSON.stringify({ watched: ["a"], marks: {}, savedAt: Date.now() - DAY_MS - 1 }));
    expect(readBatchReplay("b-1")).toBeNull();
    expect(window.localStorage.getItem("pte.batchReplay.b-1")).toBeNull();
  });
});
