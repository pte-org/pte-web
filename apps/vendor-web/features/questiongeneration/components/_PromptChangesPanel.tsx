"use client";

import type { ReactElement } from "react";
import { cn } from "@pte/ui";
import type { TracedLineVerdict } from "@pte/api-client";
import { PROMPT_CHANGES_TEXT } from "../promptChangesConstants";
import type { PromptChanges } from "../utils/promptChanges";

interface PromptChangesPanelProps {
  changes: PromptChanges;
  locale: "vi" | "en";
}

const MARK: Record<TracedLineVerdict, string> = { met: "✓", notMet: "✕", notApplicable: "⊘", notReported: "…" };

const TONE: Record<TracedLineVerdict, string> = {
  met: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  notMet: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
  notApplicable: "bg-[var(--surface-subtle)] text-[var(--ink-muted)] line-through",
  notReported: "bg-[var(--surface-subtle)] text-[var(--ink-muted)]",
};

/**
 * "Changes in this prompt": every line added since the version before, as a chip with the reviewer's view of it, and
 * the lines removed. It is evidence that a prompt change took effect; it never decides whether the question passes.
 */
export const PromptChangesPanel = ({ changes, locale }: PromptChangesPanelProps): ReactElement | null => {
  if (changes.added.length === 0 && changes.removed.length === 0) return null;
  const text = PROMPT_CHANGES_TEXT[locale];
  return (
    <section className="space-y-2 rounded-lg border border-dashed border-[var(--shell-border)] p-3"
      aria-label={text.title}>
      <div className="flex flex-wrap items-baseline gap-2">
        <h4 className="text-xs font-semibold text-[var(--ink-primary)]">{text.title}</h4>
        <span className="text-[11px] text-[var(--ink-muted)]">{text.aiAssessed}</span>
      </div>
      {changes.added.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {changes.added.map((line) => (
            <li key={`${line.source}-${line.id}`} title={line.note ?? text.verdict[line.verdict]}
              className={cn("inline-flex max-w-full items-center gap-1 rounded-full px-2 py-0.5 text-xs", TONE[line.verdict])}>
              <span aria-label={text.verdict[line.verdict]}>{MARK[line.verdict]}</span>
              <span className="truncate">{line.text}</span>
              <span className="text-[10px] opacity-70">· {text.source[line.source]}</span>
            </li>
          ))}
        </ul>
      )}
      {changes.added.some((line) => line.note) && (
        <dl className="space-y-1 text-xs">
          {changes.added.filter((line) => line.note).map((line) => (
            <div key={`note-${line.source}-${line.id}`} className="flex gap-2">
              <dt className="shrink-0 text-[var(--ink-secondary)]">{MARK[line.verdict]} {line.text}</dt>
              <dd className="text-[var(--ink-muted)]">— {line.note}</dd>
            </div>
          ))}
        </dl>
      )}
      {changes.removed.length > 0 && (
        <p className="text-xs text-[var(--ink-muted)]">
          {text.removed}: {changes.removed.join(" · ")}
        </p>
      )}
    </section>
  );
};
