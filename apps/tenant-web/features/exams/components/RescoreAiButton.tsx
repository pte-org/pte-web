"use client";

import type { ReactElement } from "react";
import { Alert, Button } from "@pte/ui";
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

  const hasWork = rescorableCount > 0;
  if (publicationLocked || (!hasWork && !rescore.isSuccess)) return null;

  return (
    <div className="flex flex-col gap-2 rounded-md bg-[var(--surface-subtle)] p-4 text-sm">
      {hasWork && <p>{text.withCount("rescoreDescription", rescorableCount)}</p>}
      {rescore.isSuccess && <Alert tone="success">{text.rescoreQueued}</Alert>}
      {rescore.isError && <Alert tone="error">{gate.scoringErrorMessage(rescore.error)}</Alert>}
      {hasWork && (
        <div>
          <Button type="button" onClick={() => rescore.mutate()} disabled={!gate.canScore || rescore.isPending}>
            {rescore.isPending ? text.rescoreSubmitting : text.withCount("rescoreButton", rescorableCount)}
          </Button>
          {gate.blockedHint && (
            <p className="mt-2 text-xs text-[var(--ink-secondary)]">{gate.blockedHint}</p>
          )}
        </div>
      )}
    </div>
  );
};
