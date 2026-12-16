import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { PromptCatalogResponse } from "@pte/api-client";

const CATALOG: PromptCatalogResponse = {
  promptVersion: 1,
  categories: [
    {
      category: "GENERATION",
      entries: [{ category: "GENERATION", key: "READ_ALOUD", title: "Read Aloud", tags: [] }],
    },
    { category: "REVIEW", entries: [{ category: "REVIEW", key: "REVIEWER", title: "Reviewer", tags: [] }] },
    {
      category: "SCORING",
      entries: [{ category: "SCORING", key: "WRITE_ESSAY", title: "WRITE_ESSAY", tags: ["GEMINI", "CODE"] }],
    },
    { category: "SHARED", entries: [{ category: "SHARED", key: "COMMON_GENERATOR", title: "Common", tags: [] }] },
  ],
};

vi.mock("../../../../features/aiadmin/api", () => ({
  usePromptCatalog: () => ({ data: CATALOG, isError: false, isLoading: false }),
  usePromptProposals: () => ({ data: [{ category: "SCORING", key: "WRITE_ESSAY", status: "PENDING", versionNo: 2, authorUserPublicId: null }] }),
}));

import { PromptsView } from "../../../../features/aiadmin/components/PromptsView";

describe("PromptsView", () => {
  it("lists the visible categories with their counts and opens a prompt from its row", () => {
    const html = renderToStaticMarkup(
      <LocaleProvider>
        <PromptsView />
      </LocaleProvider>,
    );

    expect(html).toContain("READ_ALOUD");
    expect(html).toContain("/admin/ai/prompts/GENERATION/READ_ALOUD");
    for (const label of ["Sinh đề", "Review đề", "Chấm điểm"]) {
      expect(html).toContain(label);
    }
    // Shared blocks stay on the server but are hidden: no tab, no row.
    expect(html).not.toContain("Khối dùng chung");
    expect(html).not.toContain("COMMON_GENERATOR");
    // A prompt with a change waiting for approval says so; the others are in use.
    expect(html).toContain("Chờ duyệt");
    expect(html).toContain("Đang hiệu lực");
  });
});
