"use client";

import type { ReactElement } from "react";
import { cn, ProgressBar } from "@pte/ui";
import {
  GENERATION_CEFR_LEVELS,
  GENERATION_SECTIONS,
  MATRIX_EMPTY_TOTAL,
} from "../dialogConstants";
import type { DialogMessages } from "../messages/dialog.en";
import { levelTotals, sectionTotals } from "../utils/generationMatrix";
import type { GenerationSelection } from "../utils/generationSelection";

interface DistributionProps {
  selection: GenerationSelection;
  total: number;
  messages: DialogMessages;
}

interface BarListProps {
  title: string;
  bars: readonly { key: string; label: string; value: number }[];
  max: number;
  /** Short lists (the six levels) sit in two columns to keep the side column low. */
  isTwoColumns?: boolean;
}

const BarList = ({ title, bars, max, isTwoColumns = false }: BarListProps): ReactElement => (
  <section className="space-y-1.5">
    <h3 className="text-xs font-medium uppercase text-[var(--ink-muted)]">{title}</h3>
    <div className={isTwoColumns ? "grid grid-cols-2 gap-x-4 gap-y-1.5" : "space-y-1.5"}>
    {bars.map((bar) => (
      <div
        key={bar.key}
        className={cn(
          "grid items-center gap-2 text-sm",
          isTwoColumns
            ? "grid-cols-[1.5rem_minmax(0,1fr)_1.5rem]"
            : "grid-cols-[4.5rem_minmax(0,1fr)_2rem]",
        )}
      >
        <span className="text-[var(--ink-secondary)]">{bar.label}</span>
        <ProgressBar value={bar.value} max={Math.max(max, 1)} label={bar.label} />
        <span className="text-right tabular-nums">
          {bar.value > 0 ? bar.value : MATRIX_EMPTY_TOTAL}
        </span>
      </div>
    ))}
    </div>
  </section>
);

/** Where the questions land: per CEFR level and per skill, scaled to the largest bar so small mixes stay legible. */
export const GenerationDistribution = ({
  selection,
  total,
  messages,
}: DistributionProps): ReactElement => {
  // Empty bars say nothing: one line until there is something to compare.
  if (total === 0)
    return <p className="text-xs text-[var(--ink-muted)]">{messages.sideDistributionEmpty}</p>;
  const levels = levelTotals(selection);
  const sections = sectionTotals(selection);
  const levelBars = GENERATION_CEFR_LEVELS.map((level) => ({
    key: level,
    label: level,
    value: levels[level],
  }));
  const sectionBars = GENERATION_SECTIONS.map((section) => ({
    key: section,
    label: messages[`skill${section}`],
    value: sections[section] ?? 0,
  }));
  return (
    <div className="space-y-3">
      <BarList
        title={messages.sideDistribution}
        bars={levelBars}
        max={Math.max(...levelBars.map((bar) => bar.value))}
        isTwoColumns
      />
      <BarList title={messages.sideBySkill} bars={sectionBars} max={total} />
    </div>
  );
};
