"use client";

import type { ReactElement } from "react";
import type { AiFeature, AiFeatureBindingResponse } from "@pte/api-client";
import { Button, useLocale } from "@pte/ui";
import { useTestAiProvider } from "../aiConfigApi";
import { BACKED_UP, fill, takesModel, type AiConfigCopy } from "../aiConfigConstants";
import { probeReason } from "../aiConfigReasons";
import type { SlotDraft } from "../hooks/useCardDraft";

const HEADING = "text-sm font-semibold text-[var(--ink-primary)]";
const NOTE = "text-sm text-[var(--ink-secondary)]";

interface AiBackupSectionProps {
  feature: AiFeature;
  bindings: readonly AiFeatureBindingResponse[];
  copy: AiConfigCopy;
  onOpenBackup: () => void;
}

/** The shared backup that stands in for this feature; it is changed on the Backup tab, for every feature at once. */
export const AiBackupSection = ({ feature, bindings, copy, onOpenBackup }: AiBackupSectionProps): ReactElement => {
  const slot = feature === "GENERATION_PICTURE" ? "BACKUP_PICTURE" : "BACKUP_TEXT";
  const backup = bindings.find((binding) => binding.feature === slot);
  const text = !BACKED_UP.includes(feature) ? copy.BACKUP_NOT_APPLICABLE
    : backup?.model ? fill(copy.BACKUP_SHARED, { name: backup.providerName ?? "", model: backup.model })
      : copy.BACKUP_NOT_SET;
  return (
    <section className="space-y-2 border-t border-[var(--shell-border)] pt-4">
      <h3 className={HEADING}>{copy.BACKUP_SECTION}</h3>
      <p className={NOTE}>{text}</p>
      {BACKED_UP.includes(feature) ? (
        <Button size="sm" variant="secondary" onClick={onOpenBackup}>{copy.OPEN_BACKUP_TAB}</Button>
      ) : null}
    </section>
  );
};

interface AiTestSectionProps {
  feature: AiFeature;
  slot: SlotDraft;
  copy: AiConfigCopy;
}

/** Tries the chosen provider and model with a short request, before or after saving. */
export const AiTestSection = ({ feature, slot, copy }: AiTestSectionProps): ReactElement | null => {
  const test = useTestAiProvider();
  const { locale } = useLocale();
  if (slot.providerId === "" || (takesModel(feature) && slot.model.trim() === "")) return null;
  const result = test.data;
  const run = (): void => test.mutate({ providerId: slot.providerId, model: takesModel(feature) ? slot.model.trim() : null });
  return (
    <section className="space-y-2">
      <Button variant="secondary" className="w-full" onClick={run} isLoading={test.isPending}>{copy.TEST_CONNECTION}</Button>
      {result ? (
        <p className={NOTE}>
          {result.ok ? fill(copy.TEST_OK, { ms: result.latencyMs })
            : fill(copy.TEST_FAILED, { reason: probeReason(locale, result.failureCode) })}
        </p>
      ) : null}
    </section>
  );
};

export const SECTION_HEADING = HEADING;
