"use client";

import type { ReactElement } from "react";
import { Button, useLocale } from "@pte/ui";
import { useTestAiProvider } from "../aiConfigApi";
import { fill, type AiConfigCopy } from "../aiConfigConstants";
import { probeReason } from "../aiConfigReasons";

interface AiPictureTestProps {
  /** The provider the picture slot draws with; null when none is chosen yet. */
  providerId: string | null;
  model: string;
  copy: AiConfigCopy;
}

const MS_PER_SECOND = 1000;

/**
 * Asks the chosen model to draw one picture, so the admin learns whether it can draw before relying on it. Each test
 * is a real (paid) drawing that takes about twenty seconds, so it runs only on the button, never on its own.
 */
export const AiPictureTest = ({ providerId, model, copy }: AiPictureTestProps): ReactElement | null => {
  const test = useTestAiProvider();
  const { locale } = useLocale();
  if (!providerId || model.trim() === "") return null;
  const result = test.data;
  const run = (): void => test.mutate({ providerId, model: model.trim(), picture: true });
  return (
    <div className="space-y-1">
      <Button size="sm" variant="secondary" onClick={run} isLoading={test.isPending}>
        {test.isPending ? copy.PICTURE_TESTING : copy.PICTURE_TEST}
      </Button>
      {result && !test.isPending ? (
        <p className="text-sm text-[var(--ink-secondary)]">
          {result.ok
            ? fill(copy.PICTURE_OK, { seconds: Math.round(result.latencyMs / MS_PER_SECOND) })
            : fill(copy.TEST_FAILED, { reason: probeReason(locale, result.failureCode) })}
        </p>
      ) : null}
    </div>
  );
};
