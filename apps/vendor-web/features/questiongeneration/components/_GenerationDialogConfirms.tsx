"use client";

import type { ReactElement } from "react";
import { ConfirmDialog } from "@pte/ui";
import { GENERATION_POOLS } from "../dialogConstants";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";

const SECONDS_PER_MINUTE = 60;

export type GenerationConfirm = "start" | "discard";

interface Props {
  open: GenerationConfirm | null;
  messages: DialogMessages;
  total: number;
  etaSeconds: number;
  pool: string;
  /** Today's limit still left, when the server tells. */
  quotaLeft: number | null;
  isSubmitting: boolean;
  /** Editor with unsaved input: starting a batch leaves the page, which is asked once more. */
  isLeaveOpen: boolean;
  onClose: () => void;
  onStart: () => void;
  onDiscard: () => void;
  onLeave: () => void;
  onLeaveCancel: () => void;
}

/** The questions asked before something that cannot be taken back: starting a batch, dropping the table, leaving. */
export const GenerationDialogConfirms = (props: Props): ReactElement => {
  const { messages, total, pool, quotaLeft } = props;
  const minutes = Math.max(1, Math.ceil(props.etaSeconds / SECONDS_PER_MINUTE));
  const poolKey = GENERATION_POOLS.find((candidate) => candidate === pool);
  const startDescription =
    formatMessage(messages.startConfirmDescription, {
      total,
      minutes,
      pool: poolKey ? messages[`pool${poolKey}`] : pool,
    }) +
    (quotaLeft === null
      ? ""
      : formatMessage(messages.startConfirmQuota, { after: Math.max(0, quotaLeft - total) }));
  return (
    <>
      <ConfirmDialog
        open={props.open === "start"}
        title={messages.startConfirmTitle}
        description={startDescription}
        confirmLabel={messages.startConfirmGo}
        cancelLabel={messages.startConfirmBack}
        tone="warning"
        isConfirming={props.isSubmitting}
        onConfirm={props.onStart}
        onClose={props.onClose}
      />
      <ConfirmDialog
        open={props.open === "discard"}
        title={messages.discardTitle}
        description={messages.discardDescription}
        confirmLabel={messages.discardConfirm}
        cancelLabel={messages.discardKeep}
        tone="warning"
        onConfirm={props.onDiscard}
        onClose={props.onClose}
      />
      <ConfirmDialog
        open={props.isLeaveOpen}
        title={messages.leaveTitle}
        description={messages.leaveDescription}
        confirmLabel={messages.leaveConfirm}
        cancelLabel={messages.leaveCancel}
        tone="warning"
        isConfirming={props.isSubmitting}
        onConfirm={props.onLeave}
        onClose={props.onLeaveCancel}
      />
    </>
  );
};
