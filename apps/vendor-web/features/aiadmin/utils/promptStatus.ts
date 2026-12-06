import type { PromptProposalStatus, PromptSummary } from "@pte/api-client";
import type { PromptCopy } from "../promptConstants";

/** A prompt runs its version in use, or has a change at one step of approval. */
export type PromptListStatus = "ACTIVE" | PromptProposalStatus["status"];

export const PROMPT_LIST_STATUSES: readonly PromptListStatus[] = ["PENDING", "DRAFT", "REJECTED", "ACTIVE"];

const STATUS_COPY: Record<PromptListStatus, keyof PromptCopy> = {
  ACTIVE: "STATUS_ACTIVE",
  DRAFT: "STATUS_DRAFT",
  PENDING: "STATUS_PENDING",
  REJECTED: "STATUS_REJECTED",
};

export const promptStatusLabel = (copy: PromptCopy, status: PromptListStatus): string => copy[STATUS_COPY[status]];

/** Keys are stored upper case for task-type prompts, so a prompt is matched on its category and key, case aside. */
const proposalKey = (category: string, key: string): string => `${category}:${key.toUpperCase()}`;

/** Each prompt's status, from the open proposals; a prompt with none is in use as it is. */
export function promptStatusLookup(
  proposals: readonly PromptProposalStatus[] | undefined,
): (entry: PromptSummary) => PromptListStatus {
  const byPrompt = new Map((proposals ?? []).map((open) => [proposalKey(open.category, open.key), open.status]));
  return (entry) => byPrompt.get(proposalKey(entry.category, entry.key)) ?? "ACTIVE";
}
