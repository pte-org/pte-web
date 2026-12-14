import { describe, expect, it } from "vitest";
import {
  applyRecord,
  cancelOnScreen,
  frameOfQuestion,
  isQuestionPlayed,
  isReplaying,
} from "../../../../../../features/questiongeneration/replay/store";
import { finishOnServer, record, runningPage } from "./storeHelpers";

describe("the replay store: a question cancelled from the page", () => {
  it("stops where it stands and reads as cancelled, freeing its lane once the server ends it", () => {
    const state = cancelOnScreen(runningPage(["a"], 1), "a");
    expect(isQuestionPlayed(state, "a", 0)).toBe(true);
    expect(frameOfQuestion(state, "a", 0)?.outcome).toBe("CANCELLED");
    expect(isReplaying(applyRecord(state, "a", record("a", "CANCELLED", ["CANCELLED"])), "a")).toBe(false);
  });

  it("never shows a question the server had saved meanwhile as saved", () => {
    const state = cancelOnScreen(finishOnServer(runningPage(["a"], 1), "a"), "a");
    expect(frameOfQuestion(state, "a", 0)?.outcome).toBe("CANCELLED");
  });

  it("leaves a job with nothing to cut as it is", () => {
    const state = runningPage(["a"], 1);
    expect(cancelOnScreen(state, "b")).toBe(state);
  });
});
