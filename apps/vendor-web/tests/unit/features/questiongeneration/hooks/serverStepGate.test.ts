import { describe, expect, it } from "vitest";
import { serverStageOfGate } from "../../../../../features/questiongeneration/hooks/useServerStepGate";

describe("serverStageOfGate", () => {
  it("releases the server after the checks, the review and the media", () => {
    expect(serverStageOfGate(2)).toBe("WRITTEN");
    expect(serverStageOfGate(3)).toBe("REVIEWED");
    expect(serverStageOfGate(4)).toBe("MEDIA");
  });

  it("asks nothing of the server where only the screen waits", () => {
    expect(serverStageOfGate(1)).toBeNull();
    expect(serverStageOfGate(null)).toBeNull();
  });
});
