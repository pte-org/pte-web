"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { levelDotClass } from "@pte/ui";
import { fill, type PromptEditCopy } from "../promptEditConstants";
import type { PromptLevelSection } from "../promptLevels";

interface PromptLevelsViewProps {
  section: PromptLevelSection;
  copy: PromptEditCopy;
  /** The task type's page on the scoring rubric screen, where the same descriptions are shown. */
  rubricHref: string;
}

/**
 * The level descriptions a scoring prompt sends to the AI, laid out like the scoring rubric screen: each trait, then
 * its levels from the highest, after the instructions that come with them. Read from the stored prompt, so it is
 * exactly what the model receives.
 */
export const PromptLevelsView = ({ section, copy, rubricHref }: PromptLevelsViewProps): ReactElement => (
  <div className="space-y-4">
    <p className="text-xs text-[var(--ink-muted)]">
      {copy.LEVELS_SOURCE}{" "}
      <Link href={rubricHref} className="font-medium text-[var(--action)] hover:underline">{copy.LEVELS_OPEN_RUBRIC}</Link>
    </p>
    {section.paragraphs.map((paragraph) => (
      <p key={paragraph} className="text-sm text-[var(--ink-secondary)]">{paragraph}</p>
    ))}
    {section.groups.map((group) => {
      const topLevel = group.levels[0]?.level ?? 0;
      return (
        <section key={group.label} className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)]">
          <h4 className="border-b border-[var(--shell-border)] px-5 py-2 text-sm font-semibold text-[var(--ink-primary)]">
            {group.label}
          </h4>
          <ol className="divide-y divide-[var(--shell-border)]">
            {group.levels.map((level) => (
              <li key={level.level} className="flex gap-4 px-5 py-2.5">
                <span className="flex w-16 shrink-0 items-center gap-2 text-sm font-semibold text-[var(--ink-primary)]">
                  <span className={`h-2.5 w-2.5 rounded-full ${levelDotClass(level.level, topLevel)}`} aria-hidden="true" />
                  {fill(copy.LEVELS_LEVEL, { n: level.level })}
                </span>
                <span className="text-sm text-[var(--ink-secondary)]">{level.text}</span>
              </li>
            ))}
          </ol>
        </section>
      );
    })}
  </div>
);
