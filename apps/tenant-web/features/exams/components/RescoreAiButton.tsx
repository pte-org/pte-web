"use client";

import type { ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, useToast } from "@pte/ui";
import { useRescoreSession } from "../api/rescore";
import { useAiScoringGate } from "../hooks/useAiScoringGate";
import { useScoringActionText } from "../hooks/useScoringActionText";

interface RescoreAiButtonProps {
  sessionPublicId: string;
  /** Failed or stuck answers the server would queue again. */
  rescorableCount: number;
  publicationLocked: boolean;
}

/** Re-queues failed and stuck AI answers. Hidden once reports are published or nothing needs it. */
export const RescoreAiButton = ({
  sessionPublicId,
  rescorableCount,
  publicationLocked,
}: RescoreAiButtonProps): ReactElement | null => {
  const text = useScoringActionText();
  const rescore = useRescoreSession(sessionPublicId);
  const gate = useAiScoringGate(sessionPublicId);
  const { showToast } = useToast();

  const hasWork = rescorableCount > 0;
  if (publicationLocked || !hasWork) return null;

  const requestRescore = (): void => {
    // The block hides once nothing is left to rescore, so the result goes through mutateAsync to reach the toast.
    rescore.mutateAsync().then(
      () => showToast(text.rescoreQueued, { tone: "success" }),
      (error: unknown) => showToast(gate.scoringErrorMessage(error) ?? getUserFacingApiErrorMessage(error), { tone: "error" }),
    );
  };

  return (
    <div className="flex flex-col gap-2 rounded-md bg-[var(--surface-subtle)] p-4 text-sm">
      <p>{text.withCount("rescoreDescription", rescorableCount)}</p>
      <div>
        <Button type="button" onClick={requestRescore} disabled={!gate.canScore || rescore.isPending}>
          {rescore.isPending ? text.rescoreSubmitting : text.withCount("rescoreButton", rescorableCount)}
        </Button>
        {gate.blockedHint && (
          <p className="mt-2 text-xs text-[var(--ink-secondary)]">{gate.blockedHint}</p>
        )}
      </div>
    </div>
  );
};
