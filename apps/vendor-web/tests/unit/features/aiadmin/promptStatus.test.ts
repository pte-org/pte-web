import { describe, expect, it } from "vitest";
import type { PromptProposalStatus, PromptSummary } from "@pte/api-client";
import { PROMPT_COPY } from "../../../../features/aiadmin/promptConstants";
import { promptStatusLabel, promptStatusLookup } from "../../../../features/aiadmin/utils/promptStatus";

const entry = (category: PromptSummary["category"], key: string): PromptSummary => ({ category, key, title: key, tags: [] });
const open = (category: PromptProposalStatus["category"], key: string, status: PromptProposalStatus["status"]): PromptProposalStatus =>
  ({ category, key, status, versionNo: 2, authorUserPublicId: null });

describe("prompt list status", () => {
  it("shows a prompt's open proposal step, matching its key whatever the case", () => {
    const statusOf = promptStatusLookup([open("SCORING", "DESCRIBE_IMAGE", "PENDING"), open("GENERATION", "READ_ALOUD", "DRAFT")]);

    expect(statusOf(entry("SCORING", "describe_image"))).toBe("PENDING");
    expect(statusOf(entry("GENERATION", "READ_ALOUD"))).toBe("DRAFT");
  });

  it("treats a prompt with no open proposal, or one in another category, as in use", () => {
    const statusOf = promptStatusLookup([open("SCORING", "DESCRIBE_IMAGE", "PENDING")]);

    expect(statusOf(entry("GENERATION", "DESCRIBE_IMAGE"))).toBe("ACTIVE");
    expect(promptStatusLookup(undefined)(entry("SCORING", "DESCRIBE_IMAGE"))).toBe("ACTIVE");
  });

  it("names each status in the page language", () => {
    expect(promptStatusLabel(PROMPT_COPY.vi, "PENDING")).toBe("Chờ duyệt");
    expect(promptStatusLabel(PROMPT_COPY.en, "ACTIVE")).toBe("In use");
  });
});
