import { describe, expect, it } from "vitest";
import { endsStage, nextReleased } from "../../../../../features/questiongeneration/replay/releaseGate";
import { START_PLAYHEAD } from "../../../../../features/questiongeneration/replay/advance";
import { heldIndexOf } from "../../../../../features/questiongeneration/replay/store/jobs";
import { newItem, newPrompt, newWrite } from "../../../../../features/questiongeneration/replay/steps";
import type { ItemScript } from "../../../../../features/questiongeneration/replay/scriptTypes";
import { frameOf } from "../../../../../features/questiongeneration/replay/frameOf";
import { CONTEXT, SETTINGS } from "./playHelpers";

const written = (heldOnServer: boolean): ItemScript => ({
  ...newItem(0),
  steps: [newPrompt(1, null), newWrite(1, 1)],
  heldOnServer,
});

describe("a question the server holds at a step", () => {
  it("stops at the end of what the screen has only while the server waits there", () => {
    expect(endsStage(written(true), 1)).toBe(true);
    expect(endsStage(written(false), 1)).toBe(false);
  });

  it("lets Continue at the last step go on to what the server sends next", () => {
    const playhead = { ...START_PLAYHEAD, step: 1, released: 1 };
    expect(nextReleased(playhead, written(true))).toBe(2);
    expect(nextReleased(playhead, written(false))).toBe(1);
  });

  it("reads the question index of the server hold", () => {
    expect(heldIndexOf("2:WRITTEN")).toBe(2);
    expect(heldIndexOf(null)).toBeNull();
  });

  it("shows Continue at the server's stop even when the screen does not stop after each step", () => {
    const done = { ...START_PLAYHEAD, step: 1, stepMs: Number.MAX_SAFE_INTEGER, released: 1 };
    expect(frameOf(written(true), done, SETTINGS, CONTEXT).held).toBe(true);
    expect(frameOf(written(false), done, SETTINGS, CONTEXT).held).toBe(false);
  });
});
