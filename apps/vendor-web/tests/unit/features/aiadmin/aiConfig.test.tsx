import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { AiFeature, AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { LocaleProvider, ToastProvider } from "@pte/ui";
import { AI_CONFIG_COPY, AI_FEATURE_GROUPS, BACKUP_TARGET, requiredKind, takesModel } from "../../../../features/aiadmin/aiConfigConstants";
import { slotValid } from "../../../../features/aiadmin/hooks/useCardDraft";
import { callReason, probeReason } from "../../../../features/aiadmin/aiConfigReasons";
import { modelsFor, presetOf, suggestedModel } from "../../../../features/aiadmin/aiProviderPresets";
import { AiHealthBanner } from "../../../../features/aiadmin/components/_AiHealthBanner";
import { ProviderCell, StatusCell } from "../../../../features/aiadmin/components/_AiFeatureRowCells";
import { AiFeatureTable } from "../../../../features/aiadmin/components/_AiFeatureTable";
import { AiSummaryStrip } from "../../../../features/aiadmin/components/_AiSummaryStrip";
import { AiProvidersPanel } from "../../../../features/aiadmin/components/_AiProvidersPanel";

vi.mock("@/lib/apiClient", () => ({ apiClient: {} }));

const copy = AI_CONFIG_COPY.en;

const binding = (feature: AiFeature, extra: Partial<AiFeatureBindingResponse> = {}): AiFeatureBindingResponse => ({
  feature, providerId: "p1", providerName: "Capstone", model: "capstone-free", backupState: "NONE",
  backupProviderName: null, backupModel: null, lastOutcome: null, lastCode: null, lastAt: null, ...extra,
});

const PROVIDERS: AiProviderResponse[] = [
  { id: "p1", name: "Capstone", kind: "OPENAI_COMPATIBLE", baseUrl: "https://capstone.example/v1", region: null,
    keySet: true, keyLast4: "abcd", usedBy: ["CHAT"] },
  { id: "p2", name: "Spare", kind: "OPENAI_COMPATIBLE", baseUrl: "https://spare.example/v1", region: null,
    keySet: false, keyLast4: null, usedBy: [] },
];

const render = (node: React.ReactNode): string => renderToStaticMarkup(
  <QueryClientProvider client={new QueryClient()}>
    <LocaleProvider><ToastProvider>{node}</ToastProvider></LocaleProvider>
  </QueryClientProvider>,
);

describe("AI configuration constants", () => {
  it("puts every feature on exactly one card", () => {
    const shown = [...AI_FEATURE_GROUPS.flatMap((group) => group.rows.flatMap((row) => (row.feature ? [row.feature] : []))),
      ...BACKUP_TARGET.features];
    expect(new Set(shown).size).toBe(shown.length);
    expect(shown).toHaveLength(10);
  });

  it("lets practice and the backup picture stay empty, but not a feature that must answer", () => {
    expect(slotValid("PRACTICE_SCORING_TEXT", { providerId: "", model: "" })).toBe(true);
    expect(slotValid("BACKUP_PICTURE", { providerId: "", model: "" })).toBe(true);
    expect(slotValid("CHAT", { providerId: "", model: "m" })).toBe(false);
    expect(slotValid("CHAT", { providerId: "p1", model: "bad model" })).toBe(false);
    expect(slotValid("CHAT", { providerId: "p1", model: "gpt-4.1" })).toBe(true);
  });

  it("asks a model only for OpenAI-compatible features", () => {
    expect(requiredKind("SPEECH_SYNTHESIS")).toBe("KOKORO");
    expect(requiredKind("SCORING_AUDIO")).toBe("AZURE_SPEECH");
    expect(takesModel("SCORING_AUDIO")).toBe(false);
    expect(takesModel("GENERATION_PICTURE")).toBe(true);
  });

  it("names failures in plain words and never shows a raw code", () => {
    expect(probeReason("vi", "UNAUTHORIZED")).toBe("key sai hoặc đã bị thu hồi");
    expect(probeReason("en", "SOMETHING_NEW")).toBe("an unexpected error");
    expect(callReason("vi", "PROVIDER_AUTH_FAILED")).toBe(callReason("vi", "AUTH_FAILED"));
    expect(callReason("en", "PROVIDER_RATE_LIMITED")).toContain("quota");
  });
});

describe("AI provider presets", () => {
  it("recognises a stored provider by its address and falls back to custom", () => {
    expect(presetOf({ kind: "OPENAI_COMPATIBLE", baseUrl: "https://api.openai.com/v1" }).id).toBe("openai");
    expect(presetOf({ kind: "OPENAI_COMPATIBLE", baseUrl: "https://capstone.example/v1" }).id).toBe("custom");
    expect(presetOf({ kind: "KOKORO", baseUrl: "http://kokoro:8880" }).id).toBe("kokoro");
  });

  it("suggests a model per job and keeps picture models apart from text models", () => {
    const openai = { kind: "OPENAI_COMPATIBLE" as const, baseUrl: "https://api.openai.com/v1" };
    expect(suggestedModel("GENERATION_PICTURE", openai)).toBe("gpt-image-1");
    expect(suggestedModel("CHAT", { kind: "OPENAI_COMPATIBLE", baseUrl: "https://x.example" })).toBeNull();
    const listed = ["gpt-4.1", "gpt-image-1", "dall-e-3"];
    expect(modelsFor("GENERATION_PICTURE", listed)).toEqual(["gpt-image-1", "dall-e-3"]);
    expect(modelsFor("CHAT", listed)).toEqual(["gpt-4.1"]);
    // A gateway naming no picture model (9router combos, Codex models) offers every model for a picture slot.
    expect(modelsFor("BACKUP_PICTURE", ["Capstone-backup", "cx/gpt-6-luna"])).toEqual(["Capstone-backup", "cx/gpt-6-luna"]);
  });

  it("has Vietnamese copy for every English key", () => {
    expect(Object.keys(AI_CONFIG_COPY.vi).sort()).toEqual(Object.keys(AI_CONFIG_COPY.en).sort());
  });
});

const SETTINGS = { chatLimit: 0, practiceAzure: true };
const AZURE: AiProviderResponse = { id: "az", name: "Azure Speech", kind: "AZURE_SPEECH", baseUrl: null,
  region: "centralindia", keySet: true, keyLast4: "T1fv", usedBy: ["SCORING_AUDIO"] };

describe("AI configuration cards", () => {
  it("shows a line's provider and model, its last call, and the address only on hover", () => {
    const chat = binding("CHAT", { backupState: "ACTIVE", lastOutcome: "FALLBACK_USED" });
    const html = render(<>
      <ProviderCell row={{ feature: "CHAT" }} binding={chat} bindings={[chat]} providers={PROVIDERS} settings={SETTINGS} copy={copy} />
      <StatusCell row={{ feature: "CHAT" }} binding={chat} bindings={[chat]} copy={copy} />
    </>);
    expect(html).toContain("Capstone");
    expect(html).toContain("capstone-free");
    expect(html).toContain(copy.OUTCOME_FALLBACK_USED);
    expect(html).toContain('title="https://capstone.example/v1 · key ••••abcd"');
    expect(html).not.toContain(copy.NO_BACKUP);
  });

  it("flags a feature whose backup is the same as its main model", () => {
    const chat = binding("CHAT", { backupState: "SAME_AS_MAIN" });
    const html = render(<StatusCell row={{ feature: "CHAT" }} copy={copy} binding={chat} bindings={[chat]} />);
    expect(html).toContain(copy.NO_BACKUP);
  });

  it("groups the features by job, an unset practice line showing the exam model that answers for it", () => {
    const html = render(<AiFeatureTable providers={[...PROVIDERS, AZURE]} copy={copy} settings={SETTINGS} onOpenBackup={() => undefined}
      bindings={[binding("SCORING_TEXT"), binding("SCORING_AUDIO", { providerId: "az", providerName: "Azure Speech", model: null }),
        binding("PRACTICE_SCORING_TEXT", { providerId: null, providerName: null, model: null })]} />);
    expect(html).toContain(copy.GROUP_generation);
    expect(html).toContain(copy.GROUP_scoring);
    expect(html).toContain(copy.GROUP_learning);
    expect(html.match(/capstone-free/g)?.length).toBe(2);
    expect(html).toContain(copy.PRACTICE_SPEECH);
  });

  it("counts working features out of those configured", () => {
    const html = render(<AiSummaryStrip copy={copy} bindings={[binding("CHAT", { lastOutcome: "OK" }),
      binding("SCORING_TEXT", { lastOutcome: "FAILED" }), binding("BACKUP_TEXT", { lastOutcome: "OK" })]} />);
    expect(html).toContain("1/2");
  });

  it("tells which feature is failing and why, and stays hidden while all is well", () => {
    const html = render(<AiHealthBanner copy={copy}
      bindings={[binding("CHAT", { lastOutcome: "FAILED", lastCode: "AUTH_FAILED" })]} />);
    expect(html).toContain(copy.HEALTH_TITLE);
    expect(html).toContain(copy.FEATURE_CHAT);
    expect(html).not.toContain("AUTH_FAILED");
    expect(render(<AiHealthBanner copy={copy} bindings={[binding("CHAT", { lastOutcome: "OK" })]} />)).toBe("");
  });

  it("shows only a masked key, and locks delete for a provider in use and View key for one without a key", () => {
    const html = render(<AiProvidersPanel providers={PROVIDERS} copy={copy} />);
    expect(html).toContain("Used by 1 features");
    expect(html).toContain("key ••••abcd");
    expect(html).toContain(copy.VIEW_KEY);
    expect(html.match(/disabled=""/g)?.length ?? 0).toBe(2);
  });
});
