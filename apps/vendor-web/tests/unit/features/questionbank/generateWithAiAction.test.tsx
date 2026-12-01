import { renderToStaticMarkup } from "react-dom/server";
import { LocaleProvider } from "@pte/ui";
import { describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ quota: undefined as { generationEnabled?: boolean } | undefined }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/features/questiongeneration/api", () => ({
  useQuestionGenerationQuota: () => ({ data: hoisted.quota }),
}));
vi.mock("@/features/questiongeneration/components", () => ({ GenerationDialog: () => null }));
// The "@/" alias is not resolved in unit tests: point the button's message imports at the real files.
vi.mock("@/features/questiongeneration/messages/en", () => import("../../../../features/questiongeneration/messages/en"));
vi.mock("@/features/questiongeneration/messages/vi", () => import("../../../../features/questiongeneration/messages/vi"));
vi.mock("@/features/questiongeneration/liveConstants", () => ({ generationLiveHref: (id: string) => id }));

import { GenerateWithAiAction } from "../../../../features/questionbank/components/GenerateWithAiAction";
import { generationMessages as viText } from "../../../../features/questiongeneration/messages/vi";

const render = (quota: { generationEnabled?: boolean } | undefined): string => {
  hoisted.quota = quota;
  return renderToStaticMarkup(
    <LocaleProvider>
      <GenerateWithAiAction draft={null} />
    </LocaleProvider>,
  );
};

describe("GenerateWithAiAction", () => {
  it("is locked with the reason while the server reports generation off", () => {
    const html = render({ generationEnabled: false });
    expect(html).toMatch(/ disabled=""/);
    expect(html).toContain(viText.generationOff); // the provider starts in Vietnamese
  });

  it("stays usable while generation is on or the quota is still loading", () => {
    expect(render({ generationEnabled: true })).not.toMatch(/ disabled=""/);
    expect(render(undefined)).not.toMatch(/ disabled=""/);
  });
});
