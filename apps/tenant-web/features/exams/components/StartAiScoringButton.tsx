"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, ConfirmDialog, useToast } from "@pte/ui";
import { useRescoreSession } from "../api/rescore";
import { useAiScoringGate } from "../hooks/useAiScoringGate";
import { useScoringActionText } from "../hooks/useScoringActionText";

interface StartAiScoringButtonProps {
  sessionPublicId: string;
  /** Every submission is already AI-scored: the button is locked, as a run would have nothing to score. */
  aiScoringDone: boolean;
}

/** First-time scoring trigger: ingests submitted answers and queues AI scoring (ADR-002, host-gated). */
export const StartAiScoringButton = ({
  sessionPublicId,
  aiScoringDone,
}: StartAiScoringButtonProps): ReactElement => {
  const text = useScoringActionText();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const scoring = useRescoreSession(sessionPublicId);
  const gate = useAiScoringGate(sessionPublicId, aiScoringDone);
  const { showToast } = useToast();

  const confirm = (): void => {
    setConfirmOpen(false);
    // mutateAsync, not mutate callbacks: the result still reaches the toast if this button unmounts meanwhile.
    scoring.mutateAsync().then(
      () => showToast(text.startQueued, { tone: "success" }),
      (error: unknown) => showToast(gate.scoringErrorMessage(error) ?? getUserFacingApiErrorMessage(error), { tone: "error" }),
    );
  };

  return (
    <div className="flex flex-col items-end gap-2">
      <div>
        <Button
          type="button"
          onClick={() => setConfirmOpen(true)}
          disabled={!gate.canScore || scoring.isPending}
        >
          {scoring.isPending ? text.startSubmitting : text.startButton}
        </Button>
      </div>
      {gate.blockedHint && (
        <p className="text-xs text-[var(--ink-secondary)]">{gate.blockedHint}</p>
      )}
      <ConfirmDialog
        open={confirmOpen}
        title={text.startConfirmTitle}
        description={text.startConfirmDescription}
        confirmLabel={text.startConfirmLabel}
        cancelLabel={text.startCancel}
        onConfirm={confirm}
        onClose={() => setConfirmOpen(false)}
      />
    </div>
  );
};
