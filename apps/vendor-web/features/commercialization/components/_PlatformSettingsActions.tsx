"use client";

import type { ReactElement } from "react";
import { Button, FormActions } from "@pte/ui";
import type { PlatformSettingsText } from "../constants";

interface PlatformSettingsActionsProps {
  text: PlatformSettingsText;
  hasChanges: boolean;
  isSaving: boolean;
  atDefaults: boolean;
  onReset: () => void;
}

/** Whether there is anything to save, then Reset and Save; Save submits the surrounding form. */
export const PlatformSettingsActions = ({
  text,
  hasChanges,
  isSaving,
  atDefaults,
  onReset,
}: PlatformSettingsActionsProps): ReactElement => (
  <FormActions align="between">
    <span
      className={`inline-flex items-center gap-2 text-sm ${hasChanges ? "text-[var(--ink-secondary)]" : "text-[var(--mint-action)]"}`}
    >
      {hasChanges ? (
        <>
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--cream-action)]" />
          {text.UNSAVED}
        </>
      ) : (
        <>✓ {text.UP_TO_DATE}</>
      )}
    </span>
    <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center">
      <Button type="button" variant="secondary" disabled={isSaving || atDefaults} onClick={onReset}>
        {text.RESET}
      </Button>
      <Button type="submit" isLoading={isSaving} disabled={!hasChanges}>
        {isSaving ? text.SAVING : text.SAVE}
      </Button>
    </div>
  </FormActions>
);
