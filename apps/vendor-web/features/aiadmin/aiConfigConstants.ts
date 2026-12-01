import type { AiFeature, AiProviderKind } from "@pte/api-client";

export const AI_CONFIG_QUERY_KEY = ["ai-admin", "config"] as const;
export const AI_PROVIDERS_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "providers"] as const;
export const AI_FEATURES_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "features"] as const;
export const AI_SETTINGS_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "settings"] as const;

export const CHAT_DAILY_LIMIT_KEY = "chat_daily_limit";
export const CHAT_DAILY_LIMIT_MIN = 0;
export const CHAT_DAILY_LIMIT_MAX = 1000;
/** How long a revealed key stays on screen before it is cleared from memory. */
export const KEY_REVEAL_SECONDS = 30;
/** The server's code when another provider already has the name being saved. */
export const NAME_TAKEN_CODE = "AI_PROVIDER_NAME_TAKEN";
/** Allowed model names, the same rule the server applies. */
export const MODEL_NAME_PATTERN = /^[A-Za-z0-9._:/@+-]{1,100}$/;

/**
 * The provider kinds a feature (and its backup) may use, the same rule the server applies. Exam speech backs up only
 * with its own kind; practice speaking takes Azure or a model that hears audio, for the main and the backup alike.
 */
export const acceptedKinds = (feature: AiFeature): readonly AiProviderKind[] => {
  if (feature === "SPEECH_SYNTHESIS") return ["KOKORO"];
  if (feature === "SCORING_AUDIO") return ["AZURE_SPEECH"];
  if (feature === "PRACTICE_SCORING_AUDIO") return ["AZURE_SPEECH", "OPENAI_COMPATIBLE"];
  return ["OPENAI_COMPATIBLE"];
};

/** The features answering in text, which one backup can be applied to at once. */
export const TEXT_FEATURES: readonly AiFeature[] = [
  "GENERATION_GENERATOR", "GENERATION_REVIEWER", "CHAT", "SCORING_TEXT", "PRACTICE_SCORING_TEXT",
];

/** Features that may stay without a provider; the others always need one. */
export const OPTIONAL_FEATURES: readonly AiFeature[] = [
  "SCORING_AUDIO", "SPEECH_SYNTHESIS", "PRACTICE_SCORING_TEXT", "PRACTICE_SCORING_AUDIO",
];

/** The practice writing slot may stay empty: practice then uses the exam scoring model. */
export const followsExam = (feature: AiFeature): boolean => feature === "PRACTICE_SCORING_TEXT";

/** Only an OpenAI-compatible provider is asked for a model. */
export const takesModel = (kind: AiProviderKind | undefined): boolean => kind === "OPENAI_COMPATIBLE";

/** The picture's main side draws with the question writer's provider and only picks a model; its backup names one. */
export const PICTURE_FEATURE: AiFeature = "GENERATION_PICTURE";
export const PICTURE_SOURCE: AiFeature = "GENERATION_GENERATOR";

export type AiCardExtra = "chatLimit";

/** One line of the feature table, which is also what one edit panel changes. */
export interface AiRow {
  feature: AiFeature;
  /** A setting saved with the line (the chatbot's daily limit). */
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
      { feature: "PRACTICE_SCORING_AUDIO" },
    ],
  },
  { id: "learning", rows: [{ feature: "SPEECH_SYNTHESIS" }, { feature: "CHAT", extra: "chatLimit" }] },
];

export { AI_CONFIG_COPY, fill, type AiConfigCopy } from "./aiConfigCopy";
