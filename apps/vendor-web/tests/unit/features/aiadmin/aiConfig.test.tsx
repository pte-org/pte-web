import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, it, vi } from "vitest";
import type { AiFeature, AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { LocaleProvider, ToastProvider } from "@pte/ui";
import {
  AI_CONFIG_COPY,
  AI_SECTIONS,
  probeReason,
  requiredKind,
  takesModel,
} from "../../../../features/aiadmin/aiConfigConstants";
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
    expect(shown).toHaveLength(7);
  });

  it("asks a model only for OpenAI-compatible features", () => {
    expect(requiredKind("SPEECH_SYNTHESIS")).toBe("KOKORO");
    expect(requiredKind("SCORING_AUDIO")).toBe("AZURE_SPEECH");
    expect(takesModel("SCORING_AUDIO")).toBe(false);
    expect(takesModel("GENERATION_PICTURE")).toBe(true);
  });

  it("names probe failures in words and keeps an unknown code", () => {
    expect(probeReason("vi", "UNAUTHORIZED")).toBe("key bị từ chối");
    expect(probeReason("en", "SOMETHING_NEW")).toBe("SOMETHING_NEW");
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

  it("warns when the backup is the same as a feature's main model", () => {
    const html = render(
      <AiBackupPanel providers={PROVIDERS} copy={copy}
        bindings={[binding("BACKUP_TEXT"), binding("CHAT", { backupState: "SAME_AS_MAIN" })]} />,
    );
    expect(html).toContain(copy.BACKUP_SAME_WARNING);
  });

  it("never shows a key and blocks deleting a provider in use", () => {
    const html = render(<AiProvidersPanel providers={PROVIDERS} copy={copy} />);
    expect(html).toContain("Used by 1 features");
    expect(html).not.toContain("abcd");
    expect(html.match(/disabled=""/g)?.length ?? 0).toBe(1);
  });
});
