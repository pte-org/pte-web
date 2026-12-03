"use client";

import type { ReactElement } from "react";
import Link from "next/link";
import { DocumentIcon } from "@pte/ui";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { formatScoreGuidePages, scoreGuideHref, scoreGuidePages } from "../scoreGuide";

interface ScoreGuideLinkProps {
  /** Opens the guide at this task type's pages; without one, the whole guide. */
  taskType?: string;
}

/** Opens the Pearson Score Guide PDF in a new tab, at a task type's scoring pages when it has any. */
export const ScoreGuideLink = ({ taskType }: ScoreGuideLinkProps): ReactElement => {
  const { messages: M, format } = useScoringRubricText();
  const range = taskType ? scoreGuidePages(taskType) : null;
  const label = range ? format("scoreGuidePages", { pages: formatScoreGuidePages(range) }) : M.scoreGuideAll;

  return (
    <Link
      href={scoreGuideHref(range?.from)}
      target="_blank"
      rel="noopener noreferrer"
      prefetch={false}
      className="inline-flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[var(--shell-border)] px-3 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:border-[var(--action)] hover:text-[var(--action)]"
    >
      <DocumentIcon className="h-4 w-4" />
      {label}
    </Link>
  );
};
