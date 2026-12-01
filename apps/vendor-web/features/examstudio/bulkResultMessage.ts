import type { BulkQuestionResult } from "@pte/api-client";

/** The three sentences of a bulk step's result, with {done}, {skipped} and {remaining} in them. */
export interface BulkResultText {
  done: string;
  skipped: string;
  remaining: string;
}

/** One sentence per part of a bulk step's result: what moved, what stayed where it was, what is left for later. */
export function bulkResultMessage(result: BulkQuestionResult, text: BulkResultText): string {
  return [
    text.done.replace("{done}", String(result.done)),
    result.skipped.length > 0 ? text.skipped.replace("{skipped}", String(result.skipped.length)) : null,
    result.remaining > 0 ? text.remaining.replace("{remaining}", String(result.remaining)) : null,
  ]
    .filter((part): part is string => part !== null)
    .join(" ");
}
