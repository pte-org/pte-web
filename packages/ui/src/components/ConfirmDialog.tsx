"use client";

import type { ReactElement, ReactNode } from "react";
import { useLocale } from "../i18n";
import { Button } from "./Button";
import { AlertTriangleIcon } from "./icons";
import { Modal } from "./Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "danger" | "warning";
  isConfirming?: boolean;
  onConfirm: () => void;
  onClose: () => void;
  /** Action of the secondary button when it differs from closing; the close (x) button still calls onClose. */
  onCancel?: () => void;
}

export const ConfirmDialog = ({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  tone = "primary",
  isConfirming = false,
  onConfirm,
  onClose,
  onCancel,
}: ConfirmDialogProps): ReactElement => {
  const { t } = useLocale();
  return (
    <Modal
      open={open}
      title={title}
      titleIcon={
        tone === "warning" ? (
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--cream-tint)] text-[var(--cream-action)] ring-4 ring-[var(--cream-tint)]/40">
            <AlertTriangleIcon className="h-5 w-5 stroke-[2.25]" />
          </span>
        ) : undefined
      }
      onClose={onClose}
      isDismissDisabled={isConfirming}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onCancel ?? onClose} disabled={isConfirming}>
            {cancelLabel ?? t("common.cancel", "Cancel")}
          </Button>
          <Button
            variant={tone === "danger" ? "danger" : "primary"}
            isLoading={isConfirming}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      {/* select-none: the dialog opens under the pointer, so a quick second click would otherwise highlight its text. */}
      <div className="select-none text-sm text-gray-600">{description}</div>
    </Modal>
  );
};
