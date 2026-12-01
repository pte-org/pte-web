import type { AiFeature, AiProviderKind, AiProviderResponse } from "@pte/api-client";

export type AiPresetId = "openai" | "gemini" | "openrouter" | "groq" | "deepseek" | "azure" | "kokoro" | "custom";

/**
 * A provider the admin picks by name. The address, the test model and the suggested models are filled in, so the
 * admin only pastes a key. Model names change as the vendors release new ones: the dropdown still lists every
 * model the provider reports, the suggestion only marks a sensible first choice.
 */
export interface AiProviderPreset {
  id: AiPresetId;
  label: string;
  kind: AiProviderKind;
  /** Null: the admin types the address (Kokoro, a custom gateway). */
  baseUrl: string | null;
  /** Where the admin creates a key. */
  keyUrl: string | null;
  /** Model the connection test asks; null lets the admin type one (custom gateway). */
  testModel: string | null;
  suggested: Partial<Record<AiFeature, string>>;
}

const TEXT_ROLES = (generator: string, light: string): Partial<Record<AiFeature, string>> => ({
  GENERATION_GENERATOR: generator,
  GENERATION_REVIEWER: light,
  CHAT: light,
  SCORING_TEXT: generator,
  BACKUP_TEXT: light,
});

export const AI_PROVIDER_PRESETS: readonly AiProviderPreset[] = [
  {
    id: "openai", label: "OpenAI", kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.openai.com/v1",
    keyUrl: "https://platform.openai.com/api-keys", testModel: "gpt-4.1-mini",
    suggested: { ...TEXT_ROLES("gpt-4.1", "gpt-4.1-mini"), GENERATION_PICTURE: "gpt-image-1", BACKUP_PICTURE: "gpt-image-1" },
  },
  {
    id: "gemini", label: "Google Gemini", kind: "OPENAI_COMPATIBLE",
    baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai", keyUrl: "https://aistudio.google.com/apikey",
    testModel: "gemini-2.5-flash", suggested: TEXT_ROLES("gemini-2.5-pro", "gemini-2.5-flash"),
  },
  {
    id: "openrouter", label: "OpenRouter", kind: "OPENAI_COMPATIBLE", baseUrl: "https://openrouter.ai/api/v1",
    keyUrl: "https://openrouter.ai/keys", testModel: "openai/gpt-4.1-mini",
    suggested: TEXT_ROLES("openai/gpt-4.1", "openai/gpt-4.1-mini"),
  },
  {
    id: "groq", label: "Groq", kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.groq.com/openai/v1",
    keyUrl: "https://console.groq.com/keys", testModel: "llama-3.3-70b-versatile",
    suggested: TEXT_ROLES("llama-3.3-70b-versatile", "llama-3.1-8b-instant"),
  },
  {
    id: "deepseek", label: "DeepSeek", kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.deepseek.com/v1",
    keyUrl: "https://platform.deepseek.com/api_keys", testModel: "deepseek-chat",
    suggested: TEXT_ROLES("deepseek-chat", "deepseek-chat"),
  },
  {
    id: "azure", label: "Azure Speech", kind: "AZURE_SPEECH", baseUrl: null,
    keyUrl: "https://portal.azure.com/#create/Microsoft.CognitiveServicesSpeechServices", testModel: null, suggested: {},
  },
  { id: "kokoro", label: "Kokoro", kind: "KOKORO", baseUrl: null, keyUrl: null, testModel: null, suggested: {} },
  { id: "custom", label: "", kind: "OPENAI_COMPATIBLE", baseUrl: null, keyUrl: null, testModel: null, suggested: {} },
];

/** Azure Speech regions offered in the dropdown; Southeast Asia first because it is closest to the users. */
export const AZURE_SPEECH_REGIONS: readonly string[] = [
  "southeastasia", "eastasia", "japaneast", "koreacentral", "australiaeast", "centralindia",
  "westeurope", "northeurope", "uksouth", "eastus", "eastus2", "westus2",
];

/** A model that draws pictures rather than writes text, recognised by the vendors' naming. */
const PICTURE_MODEL = /image|dall-e|imagen|flux|stable-diffusion|sdxl/i;
const PICTURE_FEATURES: readonly AiFeature[] = ["GENERATION_PICTURE", "BACKUP_PICTURE"];

export const isPictureFeature = (feature: AiFeature): boolean => PICTURE_FEATURES.includes(feature);

/** Only the models able to do the feature's job: picture models for pictures, the others for text. */
/**
 * The models able to do a feature's job. A picture slot gets the models named as picture models; a gateway that names
 * none of its models that way (a 9router combo, a Codex model drawing through its tools) gets all of them, since any
 * may draw. A text slot never gets a picture model.
 */
export const modelsFor = (feature: AiFeature, models: readonly string[]): string[] => {
  const pictures = models.filter((model) => PICTURE_MODEL.test(model));
  if (!isPictureFeature(feature)) return models.filter((model) => !PICTURE_MODEL.test(model));
  return pictures.length > 0 ? pictures : [...models];
};

const hostOf = (url: string | null): string | null => {
  if (!url) return null;
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return null;
  }
};

export const presetById = (id: AiPresetId): AiProviderPreset =>
  AI_PROVIDER_PRESETS.find((preset) => preset.id === id) ?? AI_PROVIDER_PRESETS[AI_PROVIDER_PRESETS.length - 1];

/** The preset a stored provider came from, recognised by its address; a gateway typed by hand is "custom". */
export const presetOf = (provider: Pick<AiProviderResponse, "kind" | "baseUrl">): AiProviderPreset => {
  if (provider.kind === "AZURE_SPEECH") return presetById("azure");
  if (provider.kind === "KOKORO") return presetById("kokoro");
  const host = hostOf(provider.baseUrl);
  return AI_PROVIDER_PRESETS.find((preset) => preset.baseUrl !== null && hostOf(preset.baseUrl) === host)
    ?? presetById("custom");
};

/** The model suggested for a feature on a provider, if its preset has one. */
export const suggestedModel = (
  feature: AiFeature,
  provider: Pick<AiProviderResponse, "kind" | "baseUrl"> | undefined,
): string | null => (provider ? presetOf(provider).suggested[feature] ?? null : null);
