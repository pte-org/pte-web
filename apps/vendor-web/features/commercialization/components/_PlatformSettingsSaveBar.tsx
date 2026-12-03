"use client";

import type { ReactElement } from "react";
import { Button } from "@pte/ui";
import type { PlatformSettingsText } from "../constants";

interface PlatformSettingsSaveBarProps {
  text: PlatformSettingsText;
  changeCount: number;
  isSaving: boolean;
  onDiscard: () => void;
}

/** Appears only once something is edited and stays at the bottom of the screen, so Save is never scrolled out of reach. */
export const PlatformSettingsSaveBar = ({
  text,
  changeCount,
  isSaving,
  onDiscard,
}: PlatformSettingsSaveBarProps): ReactElement | null => {
  if (changeCount === 0) return null;
  return (
    <div
      role="region"
      aria-live="polite"
      className="sticky bottom-4 z-10 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] px-4 py-3 shadow-lg"
    >
      <span className="inline-flex items-center gap-2 text-sm font-medium text-[var(--ink-primary)]">
        <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--cream-action)]" />
        {text.UNSAVED_COUNT.replace("{count}", String(changeCount))}
      </span>
      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" disabled={isSaving} onClick={onDiscard}>
          {text.DISCARD}
        </Button>
        <Button type="submit" isLoading={isSaving}>
          {isSaving ? text.SAVING : text.SAVE}
        </Button>
      </div>
    </div>
  );
};
