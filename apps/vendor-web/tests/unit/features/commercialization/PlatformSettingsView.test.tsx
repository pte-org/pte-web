import { describe, expect, it } from "vitest";
import type { PlatformSettingResponse } from "@pte/api-client";
import { disabledAiFeatures } from "../../../../features/commercialization/disabledAiFeatures";
import { PLATFORM_SETTING_KEYS, PLATFORM_SETTING_PRESENTATION } from "../../../../features/commercialization/constants";

const setting = (key: string, value: string): PlatformSettingResponse => ({
  publicId: key, key, value, description: null, category: "AI", type: "BOOLEAN", defaultValue: "true", unit: null,
  minimum: null, maximum: null, editable: true, requiresRestart: false,
} as PlatformSettingResponse);

const ALL_ON = [
  setting(PLATFORM_SETTING_KEYS.AI_QUESTION_GENERATION_ENABLED, "true"),
  setting(PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED, "true"),
  setting(PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED, "true"),
  setting(PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED, "true"),
];

describe("disabledAiFeatures", () => {
  it("is empty while every AI switch is on", () => {
    expect(disabledAiFeatures(ALL_ON, {})).toEqual([]);
  });

  it("lists a saved switch that is off with its admin label", () => {
    const settings = ALL_ON.map((item) => item.key === PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED
      ? { ...item, value: "false" } : item);

    expect(disabledAiFeatures(settings, {})).toEqual([{
      key: PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED,
      label: PLATFORM_SETTING_PRESENTATION[PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED].label,
    }]);
  });

  it("follows the unsaved draft over the saved value in both directions", () => {
    const settings = ALL_ON.map((item) => item.key === PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED
      ? { ...item, value: "false" } : item);

    const keys = disabledAiFeatures(settings, {
      [PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED]: "true",
      [PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED]: "false",
    }).map((item) => item.key);

    expect(keys).toEqual([PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED]);
  });

  it("ignores a switch the server does not return", () => {
    expect(disabledAiFeatures([], { [PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED]: "false" })).toEqual([]);
  });
});
