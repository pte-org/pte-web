import { renderToStaticMarkup } from "react-dom/server";
import type { PlatformSettingResponse } from "@pte/api-client";
import { LocaleProvider } from "@pte/ui";
import { describe, expect, it } from "vitest";
import { PlatformSettingGroupSection } from "../../../../features/commercialization/components/_PlatformSettingGroup";
import {
  PLATFORM_SETTING_KEYS,
  PLATFORM_SETTING_PRESENTATION,
  PLATFORM_SETTINGS_TEXT,
} from "../../../../features/commercialization/constants";
import { PLATFORM_SETTING_GROUPS } from "../../../../features/commercialization/platformSettingGroups";

const setting = (key: string, value: string): PlatformSettingResponse => ({
  publicId: key,
  key,
  value,
  description: null,
  category: "AI",
  type: "BOOLEAN",
  defaultValue: value,
  unit: null,
  minimum: null,
  maximum: null,
  editable: true,
  requiresRestart: false,
  scope: "PLATFORM",
  impact: "",
  updatedAt: null,
});

const render = (groupId: string, settings: PlatformSettingResponse[]): string => {
  const group = PLATFORM_SETTING_GROUPS.find((candidate) => candidate.id === groupId);
  if (!group) throw new Error("no group");
  return renderToStaticMarkup(
    <LocaleProvider>
      <PlatformSettingGroupSection
        group={group}
        settings={settings}
        presentations={PLATFORM_SETTING_PRESENTATION}
        text={PLATFORM_SETTINGS_TEXT}
        values={{}}
        onChange={() => undefined}
      />
    </LocaleProvider>,
  );
};

describe("platform setting groups", () => {
  it("puts every known setting in exactly one group", () => {
    const grouped = PLATFORM_SETTING_GROUPS.flatMap((group) => [...group.keys]);
    expect(new Set(grouped).size).toBe(grouped.length);
    expect([...grouped].sort()).toEqual(Object.values(PLATFORM_SETTING_KEYS).sort());
  });

  it("shows a group with its title and only the settings the API returned", () => {
    const html = render("ai", [setting(PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED, "true")]);
    expect(html).toContain("AI features");
    // Each group folds from its title, and opens with its settings shown.
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain(PLATFORM_SETTING_PRESENTATION[PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED].label);
    expect(html).not.toContain(PLATFORM_SETTING_PRESENTATION[PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED].label);
  });

  it("hides a group none of whose settings were returned", () => {
    expect(render("exams", [setting(PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED, "true")])).toBe("");
  });
});
