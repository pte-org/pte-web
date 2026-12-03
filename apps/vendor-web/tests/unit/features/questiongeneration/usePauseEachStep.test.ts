import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  readPauseEachStep,
  storePauseEachStep,
} from "../../../../features/questiongeneration/hooks/usePauseEachStep";
import { PAUSE_EACH_STEP_STORAGE_KEY } from "../../../../features/questiongeneration/typingConstants";

/** Bug 2026-12-03: the box was cleared by moving to another question and back; it is now kept like the pace. */
describe("pause after each step storage", () => {
  const store = new Map<string, string>();

  beforeEach(() => {
    store.clear();
    vi.stubGlobal("window", {
      localStorage: {
        getItem: (key: string) => store.get(key) ?? null,
        setItem: (key: string, value: string) => store.set(key, value),
      },
    });
  });
  afterEach(() => vi.unstubAllGlobals());

  it("is off until turned on, and a question opened later reads the stored choice", () => {
    expect(readPauseEachStep()).toBe(false);
    storePauseEachStep(true);
    expect(store.get(PAUSE_EACH_STEP_STORAGE_KEY)).toBe("true");
    expect(readPauseEachStep()).toBe(true);
    storePauseEachStep(false);
    expect(readPauseEachStep()).toBe(false);
  });

  it("is off when storage is blocked", () => {
    vi.stubGlobal("window", {
      localStorage: {
        getItem: () => {
          throw new Error("blocked");
        },
      },
    });
    expect(readPauseEachStep()).toBe(false);
  });
});
