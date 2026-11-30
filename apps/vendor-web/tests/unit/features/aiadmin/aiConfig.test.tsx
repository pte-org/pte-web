import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { AiFeature, AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { LocaleProvider, ToastProvider } from "@pte/ui";
import { AI_CONFIG_COPY, AI_SECTIONS, requiredKind, takesModel } from "../../../../features/aiadmin/aiConfigConstants";
import { callReason, probeReason } from "../../../../features/aiadmin/aiConfigReasons";
import { modelsFor, presetOf, suggestedModel } from "../../../../features/aiadmin/aiProviderPresets";
import { AiHealthBanner } from "../../../../features/aiadmin/components/_AiHealthBanner";
import { AiConnectionFields } from "../../../../features/aiadmin/components/_AiConnectionFields";
import { AiBackupPanel } from "../../../../features/aiadmin/components/_AiBackupPanel";
import { AiFeatureSection } from "../../../../features/aiadmin/components/_AiFeatureSection";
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
  it("puts every non-backup feature on exactly one card", () => {
    const shown = AI_SECTIONS.flatMap((section) => section.features);
    expect(new Set(shown).size).toBe(shown.length);
    expect(shown).not.toContain("BACKUP_TEXT");
    expect(shown).toHaveLength(8);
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
  });

  it("has Vietnamese copy for every English key", () => {
    expect(Object.keys(AI_CONFIG_COPY.vi).sort()).toEqual(Object.keys(AI_CONFIG_COPY.en).sort());
  });
});

describe("AI configuration cards", () => {
  it("shows each slot with its provider, model, backup and last call", () => {
    const html = render(
      <AiFeatureSection section={AI_SECTIONS[2]} providers={PROVIDERS} copy={copy}
        bindings={[binding("CHAT", { backupState: "ACTIVE", backupProviderName: "Spare", backupModel: "combo",
          lastOutcome: "FALLBACK_USED" })]} />,
    );
    expect(html).toContain("Capstone · capstone-free");
    expect(html).toContain("Backup: Spare · combo");
    expect(html).toContain(copy.OUTCOME_FALLBACK_USED);
  });

  it("lets a feature pick only providers already set up, showing their address and masked key", () => {
    const html = render(<AiConnectionFields feature="CHAT" choice={{ providerId: "p1", model: "capstone-free" }}
      providers={PROVIDERS} copy={copy} onChange={() => undefined} />);
    expect(html).toContain("Capstone");
    expect(html).toContain("https://capstone.example/v1 · key ••••abcd");
    expect(html).not.toContain("OpenAI");
  });

  it("warns when the backup is the same as a feature's main model", () => {
    const html = render(
      <AiBackupPanel providers={PROVIDERS} copy={copy}
        bindings={[binding("BACKUP_TEXT"), binding("CHAT", { backupState: "SAME_AS_MAIN" })]} />,
    );
    expect(html).toContain(copy.BACKUP_SAME_WARNING);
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
