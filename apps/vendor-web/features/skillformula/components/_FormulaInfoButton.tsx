"use client";

import { useEffect, useRef, useState, type ReactElement } from "react";
import { InfoIcon, formatShortDateTime } from "@pte/ui";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";

interface FormulaInfoProps { version: SkillFormulaVersionResponse }

/** Who wrote and approved the version and when it moved on; a fact the version does not have is left out. */
export const FormulaInfoList = ({ version }: FormulaInfoProps): ReactElement => {
  const { messages: M, locale } = useSkillFormulaText();
  const when = (value: string | null): string | null =>
    value ? formatShortDateTime(value, locale === "vi" ? "vi" : "en") : null;
  const facts = [
    { name: M.author, value: version.authorName },
    { name: M.approver, value: version.approverName },
    { name: M.submittedAt, value: when(version.submittedAt) },
    { name: M.activatedAt, value: when(version.activatedAt) },
    { name: M.retiredAt, value: when(version.retiredAt) },
  ].filter((fact) => fact.value);

  return (
    <dl className="flex flex-col gap-2.5 text-sm">
      {facts.map((fact) => (
        <div key={fact.name} className="flex items-baseline justify-between gap-4">
          <dt className="shrink-0 text-[var(--ink-secondary)]">{fact.name}</dt>
          <dd className="min-w-0 break-words text-right font-medium text-[var(--ink-primary)]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
};

/** The (i) in the corner of the formula card; opens the facts below it, closed by Escape or a click elsewhere. */
export const FormulaInfoButton = ({ version }: FormulaInfoProps): ReactElement => {
  const { messages: M } = useSkillFormulaText();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent): void => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const handleKeyDown = (event: KeyboardEvent): void => {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="absolute right-3 top-3 z-10">
      <button ref={triggerRef} type="button" aria-label={M.versionInfo} title={M.versionInfo} aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="flex size-8 items-center justify-center rounded-lg text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)]">
        <InfoIcon className="size-5" />
      </button>
      {open && (
        <div role="dialog" aria-label={M.versionInfo}
          className="absolute right-0 top-full mt-1 w-80 max-w-[80vw] rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] p-4 shadow-card">
          <FormulaInfoList version={version} />
        </div>
      )}
    </div>
  );
};
