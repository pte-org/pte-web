import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { PlatformSettingResponse } from "@pte/api-client";
import { PlatformSettingRow } from "../../../../features/commercialization/components/PlatformSettingRow";
import {
  PLATFORM_SETTING_KEYS,
  PLATFORM_SETTING_PRESENTATION,
  PLATFORM_SETTINGS_TEXT,
  type PlatformSettingKey,
} from "../../../../features/commercialization/constants";

const AI_KEY = PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED;

const booleanSetting: PlatformSettingResponse = {
  publicId: AI_KEY, key: AI_KEY, value: "true", description: null, category: "AI", type: "BOOLEAN",
  defaultValue: "true", unit: null, minimum: null, maximum: null, editable: true, requiresRestart: false,
} as PlatformSettingResponse;

const render = (value: string, key: PlatformSettingKey = AI_KEY): string => {
  const presentation = PLATFORM_SETTING_PRESENTATION[key];
  const setting: PlatformSettingResponse = {
    ...booleanSetting,
    publicId: key,
    key,
    type: presentation.isBoolean ? "BOOLEAN" : "INTEGER",
  };

  return renderToStaticMarkup(
    <LocaleProvider>
      <PlatformSettingRow
        setting={setting}
        presentation={presentation}
        text={PLATFORM_SETTINGS_TEXT}
        value={value}
        onChange={() => undefined}
      />
    </LocaleProvider>,
  );
};

it("renders a distinct icon for each platform setting", () => {
  const icons = Object.values(PLATFORM_SETTING_KEYS).map((key) => {
    const value = PLATFORM_SETTING_PRESENTATION[key].isBoolean ? "false" : "1";
    return render(value, key).match(/<svg\b[^>]*>[\s\S]*?<\/svg>/)?.[0];
  });

  expect(icons).not.toContain(undefined);
  expect(new Set(icons).size).toBe(icons.length);
});

describe("PlatformSettingRow for a boolean setting", () => {
  it("renders a switch that reports on, not a number field", () => {
    const html = render("true");

    expect(html).toContain('role="switch"');
    expect(html).toContain('aria-checked="true"');
    expect(html).not.toContain('type="number"');
  });

  it("reports off when the value is false", () => {
    expect(render("false")).toContain('aria-checked="false"');
  });
});
