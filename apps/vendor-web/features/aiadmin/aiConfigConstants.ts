import type { AiFeature, AiProviderKind } from "@pte/api-client";

export const AI_CONFIG_QUERY_KEY = ["ai-admin", "config"] as const;
export const AI_PROVIDERS_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "providers"] as const;
export const AI_FEATURES_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "features"] as const;
export const AI_SETTINGS_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "settings"] as const;

export const CHAT_DAILY_LIMIT_KEY = "chat_daily_limit";
export const PRACTICE_SPEECH_AZURE_KEY = "ai_practice_speech_azure";
export const CHAT_DAILY_LIMIT_MIN = 0;
export const CHAT_DAILY_LIMIT_MAX = 1000;
/** How long a revealed key stays on screen before it is cleared from memory. */
export const KEY_REVEAL_SECONDS = 30;
/** The server's code when another provider already has the name being saved. */
export const NAME_TAKEN_CODE = "AI_PROVIDER_NAME_TAKEN";
/** Allowed model names, the same rule the server applies. */
export const MODEL_NAME_PATTERN = /^[A-Za-z0-9._:/@+-]{1,100}$/;

/** The provider kind a feature can use; the backup slots are OpenAI-compatible. */
export const requiredKind = (feature: AiFeature): AiProviderKind =>
  feature === "SPEECH_SYNTHESIS" ? "KOKORO" : feature === "SCORING_AUDIO" ? "AZURE_SPEECH" : "OPENAI_COMPATIBLE";

/** The practice scoring slot may stay empty: practice then uses the exam scoring model. */
export const followsExam = (feature: AiFeature): boolean => feature === "PRACTICE_SCORING_TEXT";

export const takesModel = (feature: AiFeature): boolean => requiredKind(feature) === "OPENAI_COMPATIBLE";

/** A picture slot draws with the provider of another slot and only picks its own model. */
export const MODEL_ONLY_OF: Partial<Record<AiFeature, AiFeature>> = {
  GENERATION_PICTURE: "GENERATION_GENERATOR",
  BACKUP_PICTURE: "BACKUP_TEXT",
};

/** Features the shared backup can stand in for; without a usable backup they are flagged "No backup". */
export const BACKED_UP: readonly AiFeature[] = [
  "GENERATION_GENERATOR", "GENERATION_REVIEWER", "GENERATION_PICTURE", "CHAT", "SCORING_TEXT", "PRACTICE_SCORING_TEXT",
];

export type AiCardExtra = "chatLimit" | "practiceSpeech";

/** What one edit panel changes: some feature slots and, optionally, a setting saved with them. */
export interface AiEditTarget {
  features: readonly AiFeature[];
  extra?: AiCardExtra;
}

/** One line of the feature table: a feature slot, or a setting that reads like one (who marks practice speaking). */
export interface AiRow {
  feature: AiFeature | null;
  extra?: AiCardExtra;
}

export type AiGroupId = "generation" | "scoring" | "learning";

/** The feature table, grouped by the job the features do. */
export const AI_FEATURE_GROUPS: readonly { id: AiGroupId; rows: readonly AiRow[] }[] = [
  {
    id: "generation",
    rows: [{ feature: "GENERATION_GENERATOR" }, { feature: "GENERATION_REVIEWER" }, { feature: "GENERATION_PICTURE" }],
  },
  {
    id: "scoring",
    rows: [
      { feature: "SCORING_TEXT" }, { feature: "SCORING_AUDIO" }, { feature: "PRACTICE_SCORING_TEXT" },
      { feature: null, extra: "practiceSpeech" },
    ],
  },
  { id: "learning", rows: [{ feature: "SPEECH_SYNTHESIS" }, { feature: "CHAT", extra: "chatLimit" }] },
];

/** The shared backup, edited on its own tab. */
export const BACKUP_TARGET: AiEditTarget = { features: ["BACKUP_TEXT", "BACKUP_PICTURE"] };

export const targetOf = (row: AiRow): AiEditTarget => ({ features: row.feature ? [row.feature] : [], extra: row.extra });

export { AI_CONFIG_COPY, fill, type AiConfigCopy } from "./aiConfigCopy";
