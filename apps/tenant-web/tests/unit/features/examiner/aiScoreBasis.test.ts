import { describe, expect, it } from "vitest";
import type { AiScoreDetailResponse } from "@pte/api-client";
import { readAiPromptUsed, readAzureBandRange } from "@/features/examiner/utils/aiScoreBasis";

const ai = (detail: Record<string, unknown>): AiScoreDetailResponse => ({
  status: "SCORED", score: 45, criteria: {}, feedback: null, transcript: null, detail, fallback: false, failureReason: null,
});

const cutOffs = [{ band: 1, min: 20 }, { band: 2, min: 50 }, { band: 3, min: 80 }];
const withMapping = ai({ speech: { azureBandMapping: { version: 1, pronunciation: cutOffs, oralFluency: cutOffs } } });

describe("readAzureBandRange", () => {
  it("places the measured score between the cut-offs stored at scoring time", () => {
    expect(readAzureBandRange(withMapping, "PRONUNCIATION", 72)).toEqual({ from: 50, below: 80 });
    expect(readAzureBandRange(withMapping, "ORAL_FLUENCY", 95)).toEqual({ from: 80, below: null });
    expect(readAzureBandRange(withMapping, "PRONUNCIATION", 5)).toEqual({ from: null, below: 20 });
  });

  it("is absent for results scored before cut-offs were stored, or for other traits", () => {
    expect(readAzureBandRange(ai({ speech: { azureBandMapping: { version: 1 } } }), "PRONUNCIATION", 72)).toBeNull();
    expect(readAzureBandRange(withMapping, "CONTENT", 72)).toBeNull();
    expect(readAzureBandRange(withMapping, "PRONUNCIATION", null)).toBeNull();
  });
});

describe("readAiPromptUsed", () => {
  it("reads the stored prompt version and the start of its hash", () => {
    expect(readAiPromptUsed(ai({ prompt: { key: "WRITE_ESSAY", source: "STORED", versionNo: 3, sha256: "abcdef0123456789ff" } })))
      .toEqual({ versionNo: 3, hashPrefix: "abcdef012345" });
    expect(readAiPromptUsed(ai({}))).toBeNull();
  });
});
