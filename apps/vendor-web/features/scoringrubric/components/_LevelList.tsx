"use client";

import type { ReactElement } from "react";
import { levelDotClass } from "@pte/ui";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import type { RubricLevelResponse } from "@pte/api-client";

interface LevelListProps {
  levels: readonly RubricLevelResponse[];
}

/** A trait's level descriptions from the highest level down, with the Score Guide note under them. */
export const LevelList = ({ levels }: LevelListProps): ReactElement => {
  const { messages: M, format } = useScoringRubricText();
  const sorted = [...levels].sort((left, right) => right.level - left.level);
  const topLevel = sorted[0]?.level ?? 0;
  return (
    <section className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)]">
      <ol className="divide-y divide-[var(--shell-border)]">
        {sorted.map((level) => (
          <li key={level.level} className="flex gap-4 px-5 py-3">
            <span className="flex w-16 shrink-0 items-center gap-2 font-semibold text-[var(--ink-primary)]">
              <span className={`h-2.5 w-2.5 rounded-full ${levelDotClass(level.level, topLevel)}`} aria-hidden="true" />
              {format("levelLabel", { level: level.level })}
            </span>
            <span className="text-sm text-[var(--ink-secondary)]">{level.text}</span>
          </li>
        ))}
      </ol>
      <p className="border-t border-[var(--shell-border)] px-5 py-2 text-xs text-[var(--ink-muted)]">{M.levelsNote}</p>
    </section>
  );
};
