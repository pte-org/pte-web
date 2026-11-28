import type { PlatformSettingResponse } from "@pte/api-client";
import { PLATFORM_SETTING_KEYS, PLATFORM_SETTING_PRESENTATION, type PlatformSettingKey } from "./constants";

export interface DisabledAiFeature {
  key: string;
  label: string;
}

const AI_SWITCH_KEYS: readonly string[] = [
  PLATFORM_SETTING_KEYS.AI_QUESTION_GENERATION_ENABLED,
  PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED,
  PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED,
  PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED,
];

/** AI switches that are off, using the unsaved draft value when the admin has toggled one. */
export function disabledAiFeatures(
  settings: readonly PlatformSettingResponse[],
  draftValues: Readonly<Record<string, string>>,
): DisabledAiFeature[] {
  return AI_SWITCH_KEYS.flatMap((key) => {
    const setting = settings.find((candidate) => candidate.key === key);
    if (!setting || (draftValues[key] ?? setting.value) !== "false") return [];
    return [{ key, label: PLATFORM_SETTING_PRESENTATION[key as PlatformSettingKey]?.label ?? key }];
  });
}
