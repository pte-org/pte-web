"use client";

import type { ReactElement } from "react";
import { Button, useLocale } from "@pte/ui";
import { useTestAiProvider } from "../aiConfigApi";
import { fill, type AiConfigCopy } from "../aiConfigConstants";
import { probeReason } from "../aiConfigReasons";

/** What the test asks of the model: a short chat, one drawing, or writing down a short recording. */
export type AiTestMode = "chat" | "picture" | "audio";

interface AiSlotTestProps {
  /** The provider the side calls; null when none is chosen yet. */
  providerId: string | null;
  /** The model asked; null for a provider that takes none (Azure, Kokoro). */
  model: string | null;
  mode: AiTestMode;
  copy: AiConfigCopy;
}

const MS_PER_SECOND = 1000;
const IDLE = "text-xs text-[var(--ink-muted)]";
const OK = "text-xs text-[var(--mint-action)]";
const FAILED = "text-xs text-[var(--blush-action)]";

const LABELS = (copy: AiConfigCopy): Record<AiTestMode, { idle: string; busy: string; ok: string }> => ({
  chat: { idle: copy.TEST_CONNECTION, busy: copy.TEST_CONNECTION, ok: copy.TEST_OK },
  picture: { idle: copy.PICTURE_TEST, busy: copy.PICTURE_TESTING, ok: copy.PICTURE_OK },
  audio: { idle: copy.AUDIO_TEST, busy: copy.AUDIO_TESTING, ok: copy.AUDIO_OK },
});

/**
 * Tries one side of a feature before or after saving. A drawing or a listening test is a real (paid) call that takes
 * several seconds, so every test runs only on the button, never on its own.
 */
export const AiSlotTest = ({ providerId, model, mode, copy }: AiSlotTestProps): ReactElement | null => {
  const test = useTestAiProvider();
  const { locale } = useLocale();
  const ready = Boolean(providerId) && model?.trim() !== "";
  const labels = LABELS(copy)[mode];
  const result = test.data;
  const run = (): void => test.mutate({
    providerId: providerId ?? "", model: model?.trim() ?? null, picture: mode === "picture", audio: mode === "audio",
  });
  return (
    <div className="flex items-center justify-between gap-3">
      <p className={result && !test.isPending ? (result.ok ? OK : FAILED) : IDLE}>
        {test.isPending ? labels.busy
          : !result ? copy.TEST_NOT_RUN
            : result.ok ? fill(labels.ok, { ms: result.latencyMs, seconds: Math.round(result.latencyMs / MS_PER_SECOND) })
              : fill(copy.TEST_FAILED, { reason: probeReason(locale, result.failureCode) })}
      </p>
      <Button size="sm" variant="secondary" className="shrink-0" onClick={run}
        isLoading={test.isPending} disabled={!ready}>
        {labels.idle}
      </Button>
    </div>
  );
};
