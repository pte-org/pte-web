"use client";

import type { ReactElement } from "react";
import { ActionMenu, Button } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT } from "../constants";

interface TemplateToolbarActionsProps {
  onSave: () => void;
  /** Nothing to save until something on screen differs from what was last saved. */
  hasChanges: boolean;
  onOpenTimeFrame: () => void;
  onOpenCefrMix: () => void;
  isSaving: boolean;
  /** Reviewers only; the entry is left out of the menu for everyone else. */
  canActivate: boolean;
  /** False until the template is ready to go live; the menu entry is then disabled. */
  isActivatable: boolean;
  /** Approved with nothing unsaved: the review entry gives way to activation. */
  isApproved: boolean;
  onActivate: () => void;
  /** Saves, then sends the draft for review; activation needs that approval first. */
  onSubmitApproval: () => void;
}

/**
 * What the editor can do to the template. Save stays a visible button because it is used
 * constantly; the rest is rare, so it lives in the actions menu: the time frame and the CEFR mix, and
 * activating (which retires the current ACTIVE template) for reviewers only.
 * Task types are added by dragging them in.
 */
export const TemplateToolbarActions = ({
  onSave,
  hasChanges,
  onOpenTimeFrame,
  onOpenCefrMix,
  isSaving,
  canActivate,
  isActivatable,
  isApproved,
  onActivate,
  onSubmitApproval,
}: TemplateToolbarActionsProps): ReactElement => {
  const T = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);

  return (
    <>
      <Button variant="primary" isLoading={isSaving} disabled={!hasChanges} onClick={onSave}>
        {T.SAVE_DRAFT}
      </Button>
      <ActionMenu
        label={T.TEMPLATE_ACTIONS_LABEL}
        items={[
          { label: T.MENU_TIME_FRAME, onSelect: onOpenTimeFrame },
          { label: T.MENU_CEFR_MIX, onSelect: onOpenCefrMix },
          // Approved and unedited: only activation is left. Otherwise it still needs a review.
          ...(isApproved
            ? canActivate
              ? [{ label: T.ACTIVATE_ACTION, onSelect: onActivate, disabled: !isActivatable }]
              : []
            : [{ label: T.SUBMIT_APPROVAL_ACTION, onSelect: onSubmitApproval, disabled: isSaving }]),
        ]}
      />
    </>
  );
};
