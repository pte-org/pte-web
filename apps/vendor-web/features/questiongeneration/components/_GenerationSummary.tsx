"use client";

import type { ReactElement } from "react";
import type {
  QuestionGenerationCefrMix,
  QuestionGenerationQuotaResponse,
} from "@pte/api-client";
import { cn, Select } from "@pte/ui";
import {
  GENERATION_CEFR_LEVELS,
  GENERATION_POOLS,
} from "../dialogConstants";
import type { GenerationSelectionState } from "../hooks/useGenerationSelection";
import type { DialogMessages } from "../messages/dialog.en";
import type { CefrShare } from "../utils/generationMix";
import { quotaRemaining } from "../utils/generationSelection";

interface GenerationSummaryProps {
  state: GenerationSelectionState;
  total: number;
  quota: QuestionGenerationQuotaResponse | undefined;
  mix: QuestionGenerationCefrMix | null;
  /** Not shown here: the side column passes it on to the template mix note. */
  shares: readonly CefrShare[];
  messages: DialogMessages;
}

/**
 * The running total, what is left today and the shared settings. In one column it is a strip
 * above the table (the numbers that change with every edit stay in view); from the wide layout on it dissolves into
 * the side column, which stays in view as a whole.
 */
export const GenerationSummary = ({
  state,
  total,
  quota,
  mix,
  messages,
}: GenerationSummaryProps): ReactElement => {
  const { selection } = state;
  const remaining = quotaRemaining(quota);
  // The template mix owns the levels of the rows, so the default level has no say until they are put on one level.
  const isSpread = Boolean(mix && selection.spreadByMix && !selection.mixEdited);
  return (
    <section
      className={cn(
        "order-1 flex flex-wrap items-end gap-x-8 gap-y-3 rounded-lg bg-[var(--surface-subtle)] p-3",
        "xl:contents",
      )}
    >
      <div className="xl:w-full xl:border-b xl:border-[var(--shell-border)] xl:pb-3">
        <p className="text-xs font-medium uppercase text-[var(--ink-muted)]">{messages.sideTotal}</p>
        <p className="text-4xl font-bold tabular-nums text-[var(--ink-primary)]">{total}</p>
        {remaining !== null ? (
          <p
            className={cn(
              "mt-1 text-xs",
              total > remaining ? "font-medium text-[var(--blush-action)]" : "text-[var(--ink-secondary)]",
            )}
          >
            {messages.summaryRemaining}: {remaining}
            {quota?.scope ? ` (${messages[`summaryScope${quota.scope}`]})` : ""}
          </p>
        ) : null}
      </div>
      <div className="grid w-72 grid-cols-2 items-end gap-3 xl:w-full">
        <Select
          id="generation-pool"
          label={messages.poolLabel}
          value={selection.pool}
          options={GENERATION_POOLS.map((pool) => ({
            value: pool,
            label: messages[`pool${pool}`],
          }))}
          onChange={(event) => state.setShared({ pool: event.target.value })}
        />
        <Select
          id="generation-default-cefr"
          label={messages.defaultCefrLabel}
          value={selection.defaultCefr}
          options={GENERATION_CEFR_LEVELS.map((level) => ({ value: level, label: level }))}
          disabled={isSpread}
          onChange={(event) => state.setShared({ defaultCefr: event.target.value })}
        />
      </div>
    </section>
  );
};
