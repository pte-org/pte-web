import type { AiScoreDetailResponse } from "@pte/api-client";

/** The rubric cut-offs an Azure score fell between; null ends mean below the lowest or at the top band. */
export interface AzureBandRange {
  from: number | null;
  below: number | null;
}

/** Which stored scoring prompt the AI was sent, with the start of the hash of the exact text. */
export interface AiPromptUsed {
  versionNo: number | null;
  hashPrefix: string | null;
}

const MAPPING_FIELD: Record<string, string> = { PRONUNCIATION: "pronunciation", ORAL_FLUENCY: "oralFluency" };
const HASH_PREFIX_LENGTH = 12;

const recordOf = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null && !Array.isArray(value) ? (value as Record<string, unknown>) : null;

const numberOf = (value: unknown): number | null => (typeof value === "number" && Number.isFinite(value) ? value : null);

/** Where the measured score sits in the cut-offs stored at scoring time; null for results scored before they were. */
export function readAzureBandRange(ai: AiScoreDetailResponse | null | undefined, trait: string,
  value: number | null): AzureBandRange | null {
  const field = MAPPING_FIELD[trait];
  const mapping = recordOf(recordOf(recordOf(ai?.detail)?.speech)?.azureBandMapping);
  const cutOffs = field && mapping ? mapping[field] : null;
  if (value === null || !Array.isArray(cutOffs) || cutOffs.length === 0) return null;
  let from: number | null = null;
  let below: number | null = null;
  for (const cutOff of cutOffs) {
    const min = numberOf(recordOf(cutOff)?.min);
    if (min === null) continue;
    if (value >= min) from = from === null ? min : Math.max(from, min);
    else below = below === null ? min : Math.min(below, min);
  }
  return { from, below };
}

export function readAiPromptUsed(ai: AiScoreDetailResponse | null | undefined): AiPromptUsed | null {
  const prompt = recordOf(recordOf(ai?.detail)?.prompt);
  if (!prompt) return null;
  const hash = typeof prompt.sha256 === "string" ? prompt.sha256.slice(0, HASH_PREFIX_LENGTH) : null;
  return { versionNo: numberOf(prompt.versionNo), hashPrefix: hash };
}
