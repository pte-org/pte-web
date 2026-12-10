"use client";

import type { ReactElement } from "react";
import type {
  QuestionGenerationCefrMix,
  QuestionGenerationPreset,
  QuestionGenerationQuotaResponse,
} from "@pte/api-client";
import { cn, QuantityStepper, Select } from "@pte/ui";
import {
  GENERATION_CEFR_LEVELS,
  GENERATION_POOLS,
  PRESET_MULTIPLIER_MAX,
  PRESET_MULTIPLIER_MIN,
} from "../dialogConstants";
import type { GenerationSelectionState } from "../hooks/useGenerationSelection";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";
import type { CefrShare } from "../utils/generationMix";
import { quotaRemaining } from "../utils/generationSelection";
import { GenerationMixNote } from "./_GenerationMixNote";

const SECONDS_PER_MINUTE = 60;

interface GenerationSummaryProps {
  state: GenerationSelectionState;
  total: number;
  etaSeconds: number;
  quota: QuestionGenerationQuotaResponse | undefined;
  presets: readonly QuestionGenerationPreset[];
  mix: QuestionGenerationCefrMix | null;
  shares: readonly CefrShare[];
  cap: number;
  messages: DialogMessages;
}

/**
 * The running total, what is left today, the number of exams and the shared settings. In one column it is a strip
 * above the table (the numbers that change with every edit stay in view); from the wide layout on it dissolves into
 * the side column, where the total is pinned.
 */
export const GenerationSummary = ({
  state,
  total,
  etaSeconds,
  quota,
  presets,
  mix,
  shares,
  cap,
  messages,
}: GenerationSummaryProps): ReactElement => {
  const { selection } = state;
  const remaining = quotaRemaining(quota);
  // The template mix owns the levels of the rows, so the default level has no say until they are put on one level.
  const isSpread = Boolean(mix && selection.spreadByMix && !selection.mixEdited);
  const minutes = Math.max(1, Math.ceil(etaSeconds / SECONDS_PER_MINUTE));
  return (
    <section
      className={cn(
        "order-1 flex flex-wrap items-end gap-x-8 gap-y-3 rounded-lg bg-[var(--surface-subtle)] p-3",
        "xl:contents",
      )}
    >
      <div className="xl:sticky xl:top-0 xl:z-10 xl:w-full xl:border-b xl:border-[var(--shell-border)] xl:bg-[var(--surface-card)] xl:pb-3">
        <p className="text-xs font-medium uppercase text-[var(--ink-muted)]">{messages.sideTotal}</p>
        <p className="text-4xl font-bold tabular-nums text-[var(--ink-primary)]">{total}</p>
        <p className="text-xs text-[var(--ink-muted)]">
          {formatMessage(messages.sideTotalDetail, { types: selection.rows.length, minutes })}
        </p>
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
      {presets.length > 0 ? (
        <div className="max-w-xs space-y-1 xl:max-w-none">
          <QuantityStepper
            label={messages.presetMultiplierLabel}
            value={state.multiplier}
            min={PRESET_MULTIPLIER_MIN}
            max={PRESET_MULTIPLIER_MAX}
            onChange={(value) => state.setMultiplier(value, presets, cap, shares)}
          />
          <p className="text-xs text-[var(--ink-muted)]">{messages.presetMultiplierHint}</p>
        </div>
      ) : null}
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
      {/* Long explanation: kept for the side column, left out of the one-column strip so the table stays near the top. */}
      <p className="hidden text-xs text-[var(--ink-muted)] xl:block">{messages.poolHint}</p>
      {mix && isSpread ? (
        <div className="basis-full xl:basis-auto">
          <GenerationMixNote
            mix={mix}
            shares={shares}
            messages={messages}
            defaultLevel={selection.defaultCefr}
            onSingleLevel={state.singleLevel}
          />
        </div>
      ) : null}
    </section>
  );
};
