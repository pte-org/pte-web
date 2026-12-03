import { describe, expect, it } from "vitest";
import {
  outcomeOfStage,
  reasonFor,
  samePlayhead,
  START_PLAYHEAD,
} from "../../../../../features/questiongeneration/replay";

describe("reasonFor: when the outcome the job record reports may join the script", () => {
  it("waits while the stream may still send steps", () => {
    expect(reasonFor({ streamEnded: false, closed: false, jobTerminal: false })).toBe("pending");
    expect(reasonFor({ streamEnded: false, closed: false, jobTerminal: true })).toBe("pending");
    expect(reasonFor({ streamEnded: false, closed: true, jobTerminal: false })).toBe("pending");
  });

  it("joins once the stream has ended", () => {
    expect(reasonFor({ streamEnded: true, closed: false, jobTerminal: false })).toBe("end");
    expect(reasonFor({ streamEnded: true, closed: true, jobTerminal: true })).toBe("end");
  });

  it("joins when the connection is closed and the job is over, though no end came", () => {
    expect(reasonFor({ streamEnded: false, closed: true, jobTerminal: true })).toBe("closed-terminal");
  });
});

describe("outcomeOfStage", () => {
  it("is an outcome only for the stages a job record ends a question with", () => {
    expect(outcomeOfStage("SAVED")).toBe("SAVED");
    expect(outcomeOfStage("FAILED")).toBe("FAILED");
    expect(outcomeOfStage("CANCELLED")).toBe("CANCELLED");
    expect(outcomeOfStage("GENERATING")).toBeNull();
    expect(outcomeOfStage("READY")).toBeNull();
  });
});

describe("samePlayhead", () => {
  it("tells a playhead that moved from one that stood still", () => {
    expect(samePlayhead(START_PLAYHEAD, { ...START_PLAYHEAD })).toBe(true);
    expect(samePlayhead(START_PLAYHEAD, { ...START_PLAYHEAD, charMilli: 1 })).toBe(false);
    expect(samePlayhead(START_PLAYHEAD, { ...START_PLAYHEAD, released: 1 })).toBe(false);
    expect(samePlayhead(START_PLAYHEAD, { ...START_PLAYHEAD, piecePhase: "fly" })).toBe(false);
  });
});
