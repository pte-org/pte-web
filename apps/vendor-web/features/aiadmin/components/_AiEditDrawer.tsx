"use client";

import type { ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiFeature, type AiFeatureBindingResponse, type AiProviderResponse } from "@pte/api-client";
import { Button, Drawer, useToast } from "@pte/ui";
import { useSaveCard } from "../aiConfigApi";
import { MODEL_ONLY_OF, type AiConfigCopy, type AiEditTarget } from "../aiConfigConstants";
import { useCardDraft, type CardDraft, type CardSettings } from "../hooks/useCardDraft";
import { AiExtraField } from "./_AiCardExtras";
import { AiBackupSection, AiTestSection, SECTION_HEADING } from "./_AiEditSections";
import { AiSlotField } from "./_AiSlotField";

interface AiEditDrawerProps {
  target: AiEditTarget;
  /** The line being edited, shown under the title. */
  label: string;
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  settings: CardSettings;
  copy: AiConfigCopy;
  onClose: () => void;
  /** Present on the feature lines: opens the Backup tab, where the shared backup is changed. */
  onOpenBackup?: () => void;
}

/** The provider a picture slot draws with: the source slot being edited here, else the saved one. */
const sourceOf = (feature: AiFeature, draft: CardDraft, bindings: readonly AiFeatureBindingResponse[]): string | null => {
  const source = MODEL_ONLY_OF[feature];
  if (!source) return null;
  return draft.slots[source]?.providerId ?? bindings.find((binding) => binding.feature === source)?.providerId ?? null;
};

/** Edits one line of the feature table (or the shared backup): main configuration, backup, and a connection test. */
export const AiEditDrawer = ({
  target, label, bindings, providers, settings, copy, onClose, onOpenBackup,
}: AiEditDrawerProps): ReactElement => {
  const draft = useCardDraft(target, bindings, settings);
  const save = useSaveCard();
  const { showToast } = useToast();
  const single = target.features.length === 1 ? target.features[0] : null;
  const submit = (): void => save.mutate(draft.plan(), {
    onSuccess: () => { showToast(copy.SAVED, { tone: "success" }); onClose(); },
    onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });

  return (
    <Drawer open onClose={onClose} title={copy.DRAWER_TITLE} description={label}
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={save.isPending}>{copy.CANCEL}</Button>
          <Button onClick={submit} isLoading={save.isPending} disabled={!draft.valid || !draft.dirty}>{copy.SAVE_CONFIG}</Button>
        </div>
      }>
      <div className="space-y-5">
        <section className="space-y-4">
          <h3 className={SECTION_HEADING}>{copy.MAIN_SECTION}</h3>
          {target.features.map((feature) => (
            <AiSlotField key={feature} feature={feature} slot={draft.slot(feature)} providers={providers} copy={copy}
              sourceProviderId={sourceOf(feature, draft, bindings)} onChange={(slot) => draft.setSlot(feature, slot)} />
          ))}
          {target.extra ? <AiExtraField extra={target.extra} draft={draft} bindings={bindings} providers={providers} copy={copy} /> : null}
        </section>
        {single && onOpenBackup ? (
          <AiBackupSection feature={single} bindings={bindings} copy={copy} onOpenBackup={() => { onClose(); onOpenBackup(); }} />
        ) : null}
        {single && !MODEL_ONLY_OF[single] ? <AiTestSection feature={single} slot={draft.slot(single)} copy={copy} /> : null}
      </div>
    </Drawer>
  );
};
