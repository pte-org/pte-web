"use client";

import type { ReactElement } from "react";
import { cn } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { sectionIcon, sectionSurface } from "@/lib/sectionIcons";
import { SCORE_TEMPLATE_SECTION_LABELS } from "@/features/scoretemplate/constants";
import type { StudioTile } from "../types";
import { StudioTileButton } from "./_StudioTile";

interface StudioSkillGroupProps {
  section: string;
  tiles: StudioTile[];
  selectedKey: string | null;
  showDistinctExams: boolean;
  onSelect: (key: string) => void;
}

/** One skill's task types, on a panel tinted in the skill's colour with its icon beside the title. */
export const StudioSkillGroup = ({
  section,
  tiles,
  selectedKey,
  showDistinctExams,
  onSelect,
}: StudioSkillGroupProps): ReactElement => {
  const labels = useAdminCopy(SCORE_TEMPLATE_SECTION_LABELS);
  const readyCount = tiles.filter((tile) => tile.state === "ready").length;
  const label = labels[section as keyof typeof labels] ?? section;

  return (
    <section
      aria-label={label}
      className={cn("space-y-3 rounded-xl border p-5", sectionSurface(section))}
    >
      <header className="flex items-center gap-2.5">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--surface-card)] shadow-sm">
          {sectionIcon(section)}
        </span>
        <h2 className="text-base font-semibold text-[var(--ink-primary)]">{label}</h2>
        <span className="text-xs tabular-nums text-[var(--ink-muted)]">
          {readyCount}/{tiles.length}
        </span>
      </header>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {tiles.map((tile) => (
          <StudioTileButton
            key={tile.key}
            tile={tile}
            selected={tile.key === selectedKey}
            showDistinctExams={showDistinctExams}
            onSelect={onSelect}
          />
        ))}
      </div>
    </section>
  );
};
