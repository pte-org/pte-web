import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { AiFeature, AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { LocaleProvider, ToastProvider } from "@pte/ui";
import { AI_CONFIG_COPY, AI_FEATURE_GROUPS, acceptedKinds, takesModel } from "../../../../features/aiadmin/aiConfigConstants";
import { draftValid, sharedByEveryTextFeature } from "../../../../features/aiadmin/hooks/useCardDraft";
import { callReason, probeReason } from "../../../../features/aiadmin/aiConfigReasons";
import { modelsFor, presetOf, suggestedModel } from "../../../../features/aiadmin/aiProviderPresets";
import { AiHealthBanner } from "../../../../features/aiadmin/components/_AiHealthBanner";
import { BackupCell, ProviderCell, StatusCell } from "../../../../features/aiadmin/components/_AiFeatureRowCells";
import { AiFeatureTable } from "../../../../features/aiadmin/components/_AiFeatureTable";
import { AiSummaryStrip } from "../../../../features/aiadmin/components/_AiSummaryStrip";
import { AiProvidersPanel } from "../../../../features/aiadmin/components/_AiProvidersPanel";

vi.mock("@/lib/apiClient", () => ({ apiClient: {} }));

const copy = AI_CONFIG_COPY.en;

const binding = (feature: AiFeature, extra: Partial<AiFeatureBindingResponse> = {}): AiFeatureBindingResponse => ({
  feature, providerId: "p1", providerName: "Capstone", model: "capstone-free", providerKind: "OPENAI_COMPATIBLE",
  backupState: "NONE", backupProviderId: null, backupProviderName: null, backupModel: null, lastOutcome: null, lastCode: null, lastAt: null, ...extra,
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
  it("puts every feature on exactly one line", () => {
    const shown = AI_FEATURE_GROUPS.flatMap((group) => group.rows.map((row) => row.feature));
    expect(new Set(shown).size).toBe(shown.length);
    expect(shown).toHaveLength(9);
  });

  const KINDS: Record<string, "OPENAI_COMPATIBLE" | "AZURE_SPEECH"> = { p1: "OPENAI_COMPATIBLE", az: "AZURE_SPEECH" };
  const kindOf = (id: string): "OPENAI_COMPATIBLE" | "AZURE_SPEECH" | undefined => KINDS[id];
  const NONE = { providerId: "", model: "" };

  it("lets optional features stay empty, but not a feature that must answer, nor a backup without a main", () => {
    expect(draftValid("PRACTICE_SCORING_TEXT", NONE, NONE, kindOf)).toBe(true);
    expect(draftValid("PRACTICE_SCORING_AUDIO", NONE, { providerId: "az", model: "" }, kindOf)).toBe(false);
    expect(draftValid("CHAT", { providerId: "", model: "m" }, NONE, kindOf)).toBe(false);
    expect(draftValid("CHAT", { providerId: "p1", model: "bad model" }, NONE, kindOf)).toBe(false);
    expect(draftValid("CHAT", { providerId: "p1", model: "gpt-4.1" }, { providerId: "p1", model: "" }, kindOf)).toBe(false);
    expect(draftValid("CHAT", { providerId: "p1", model: "gpt-4.1" }, { providerId: "p1", model: "mini" }, kindOf)).toBe(true);
    // Practice speaking is heard by Azure only, which takes no model.
    expect(draftValid("PRACTICE_SCORING_AUDIO", { providerId: "az", model: "" }, NONE, kindOf)).toBe(true);
    expect(draftValid("PRACTICE_SCORING_AUDIO", { providerId: "p1", model: "audio" }, { providerId: "az", model: "" }, kindOf))
      .toBe(false);
    expect(draftValid("GENERATION_PICTURE", { providerId: "", model: "gpt-image-1" }, NONE, kindOf)).toBe(true);
  });

  it("sees a text backup as shared once every configured text feature already uses it", () => {
    const spare = { backupProviderId: "p2", backupModel: "spare-model" };
    const all = ["GENERATION_GENERATOR", "GENERATION_REVIEWER", "CHAT", "SCORING_TEXT"] as const;
    const shared = [...all.map((feature) => binding(feature, spare)), binding("PRACTICE_SCORING_TEXT", { providerId: null })];
    expect(sharedByEveryTextFeature(shared, { providerId: "p2", model: "spare-model" })).toBe(true);
    expect(sharedByEveryTextFeature(shared, { providerId: "p2", model: "other" })).toBe(false);
    const oneDiffers = [...all.slice(1).map((feature) => binding(feature, spare)), binding("GENERATION_GENERATOR")];
    expect(sharedByEveryTextFeature(oneDiffers, { providerId: "p2", model: "spare-model" })).toBe(false);
  });

  it("accepts the server's provider kinds per feature and asks a model only for OpenAI-compatible ones", () => {
    expect(acceptedKinds("SPEECH_SYNTHESIS")).toEqual(["KOKORO"]);
    expect(acceptedKinds("SCORING_AUDIO")).toEqual(["AZURE_SPEECH"]);
    expect(acceptedKinds("PRACTICE_SCORING_AUDIO")).toEqual(["AZURE_SPEECH"]);
    expect(takesModel("AZURE_SPEECH")).toBe(false);
    expect(takesModel("OPENAI_COMPATIBLE")).toBe(true);
  });

  it("names failures in plain words and never shows a raw code", () => {
    expect(probeReason("vi", "UNAUTHORIZED")).toBe("key sai hoặc đã bị thu hồi");
    expect(probeReason("en", "SOMETHING_NEW")).toBe("an unexpected error");
    expect(probeReason("vi", "NO_AUDIO_SUPPORT")).toBe("model này không nghe được audio");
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
    expect(modelsFor("GENERATION_PICTURE", ["Capstone-backup", "cx/gpt-6-luna"])).toEqual(["Capstone-backup", "cx/gpt-6-luna"]);
  });

  it("has Vietnamese copy for every English key", () => {
    expect(Object.keys(AI_CONFIG_COPY.vi).sort()).toEqual(Object.keys(AI_CONFIG_COPY.en).sort());
  });
});

const SETTINGS = { chatLimit: 0 };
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
  });

  it("shows each feature's own backup, or that none is set", () => {
    const kokoro = binding("SPEECH_SYNTHESIS", { backupState: "ACTIVE", backupProviderId: "k2", backupProviderName: "Kokoro 2" });
    expect(render(<BackupCell binding={kokoro} copy={copy} />)).toContain("Kokoro 2");
    expect(render(<BackupCell binding={binding("CHAT")} copy={copy} />)).toContain(copy.BACKUP_NOT_SET);
  });

  it("flags a backup that repeats the main model in the Backup column, not next to the status", () => {
    const chat = binding("CHAT", { backupState: "SAME_AS_MAIN", backupProviderId: "p1", backupProviderName: "Capstone" });
    expect(render(<BackupCell binding={chat} copy={copy} />)).toContain(`title="${copy.NO_BACKUP_HINT}"`);
    const status = render(<StatusCell row={{ feature: "CHAT" }} copy={copy} binding={binding("CHAT")} bindings={[]} />);
    expect(status).not.toContain(copy.BACKUP_NOT_SET);
  });

  it("groups the features by job, an unset practice line showing the exam model that answers for it", () => {
    const html = render(<AiFeatureTable providers={[...PROVIDERS, AZURE]} copy={copy} settings={SETTINGS}
      bindings={[binding("SCORING_TEXT"), binding("SCORING_AUDIO", { providerId: "az", providerName: "Azure Speech", model: null }),
        binding("PRACTICE_SCORING_TEXT", { providerId: null, providerName: null, model: null })]} />);
    expect(html).toContain(copy.GROUP_generation);
    expect(html).toContain(copy.GROUP_scoring);
    expect(html).toContain(copy.GROUP_learning);
    expect(html.match(/capstone-free/g)?.length).toBe(2);
    expect(html).toContain(copy.FEATURE_PRACTICE_SCORING_AUDIO);
  });

  it("counts working features out of those configured", () => {
    const html = render(<AiSummaryStrip copy={copy} bindings={[binding("CHAT", { lastOutcome: "OK" }),
      binding("SCORING_TEXT", { lastOutcome: "FAILED" }), binding("SCORING_AUDIO", { providerId: null, lastOutcome: "OK" })]} />);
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
