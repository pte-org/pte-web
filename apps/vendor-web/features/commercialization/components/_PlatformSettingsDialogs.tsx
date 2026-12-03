"use client";

import type { ReactElement } from "react";
import { ConfirmDialog } from "@pte/ui";
import type { PlatformSettingsText } from "../constants";

interface PlatformSettingsDialogsProps {
  text: PlatformSettingsText;
  resetOpen: boolean;
  onResetConfirm: () => void;
  onResetClose: () => void;
  /** Each switch about to be saved off, with what stops working. */
  disabling: readonly { key: string; label: string; warning: string }[];
  disableOpen: boolean;
  onDisableConfirm: () => void;
  onDisableClose: () => void;
}

/** The two confirmations on this page: filling defaults, and saving a core AI switch off. */
export const PlatformSettingsDialogs = ({
  text,
  resetOpen,
  onResetConfirm,
  onResetClose,
  disabling,
  disableOpen,
  onDisableConfirm,
  onDisableClose,
}: PlatformSettingsDialogsProps): ReactElement => (
  <>
    <ConfirmDialog
      open={resetOpen}
      tone="warning"
      title={text.RESET_TITLE}
      description={text.RESET_TEXT}
      confirmLabel={text.RESET_CONFIRM}
      cancelLabel={text.CANCEL}
      onConfirm={onResetConfirm}
      onClose={onResetClose}
    />
    <ConfirmDialog
      open={disableOpen}
      tone="warning"
      title={text.DISABLE_TITLE}
      description={
        <div className="space-y-2">
          <p>{text.DISABLE_TEXT}</p>
          <ul className="list-disc space-y-1 pl-5">
            {disabling.map((item) => (
              <li key={item.key}>
                <span className="font-medium">{item.label}</span>: {item.warning}
              </li>
            ))}
          </ul>
        </div>
      }
      confirmLabel={text.DISABLE_CONFIRM}
      cancelLabel={text.CANCEL}
      onConfirm={onDisableConfirm}
      onClose={onDisableClose}
    />
  </>
);
