"use client";

import type { ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiFeatureBindingResponse, type AiProviderResponse } from "@pte/api-client";
import { Button, CheckIcon, Drawer, InfoIcon, useToast } from "@pte/ui";
import { useSaveCard } from "../aiConfigApi";
import { PICTURE_FEATURE, PICTURE_SOURCE, type AiConfigCopy, type AiRow } from "../aiConfigConstants";
import { useCardDraft, type CardSettings } from "../hooks/useCardDraft";
import { AiBackupCard, AiChatLimitField, AiFallbackLink, AiMainCard } from "./_AiEditSections";
import { GROUP_ICON, GROUP_TONE, groupOf } from "./_AiGroupStyle";

interface AiEditDrawerProps {
  row: AiRow;
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  settings: CardSettings;
  copy: AiConfigCopy;
  onClose: () => void;
}

/** Edits one line of the feature table: the main card, then the backup that takes over when it fails. */
export const AiEditDrawer = ({ row, bindings, providers, settings, copy, onClose }: AiEditDrawerProps): ReactElement => {
  const draft = useCardDraft(row, bindings, providers, settings);
  const save = useSaveCard();
  const { showToast } = useToast();
  const { feature } = row;
  const group = groupOf(feature);
  const source = feature === PICTURE_FEATURE
    ? bindings.find((binding) => binding.feature === PICTURE_SOURCE)?.providerId ?? null : null;
  const submit = (): void => save.mutate(draft.plan(), {
    onSuccess: () => { showToast(copy.SAVED, { tone: "success" }); onClose(); },
    onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });

  return (
    <Drawer open onClose={onClose} title={`${copy.DRAWER_CRUMB} / ${copy[`GROUP_${group}`]}`}
      footer={
        <div className="flex w-full items-center justify-between gap-2">
          <span className="flex items-center gap-1.5 text-xs text-[var(--ink-muted)]">
            <InfoIcon className="h-3.5 w-3.5" />{copy.SAVE_TO_APPLY}
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={onClose} disabled={save.isPending}>{copy.CANCEL}</Button>
            <Button leftIcon={<CheckIcon className="h-4 w-4" />} onClick={submit} isLoading={save.isPending}
              disabled={!draft.valid || !draft.dirty}>{copy.SAVE_CONFIG}</Button>
          </div>
        </div>
      }>
      <div className="space-y-4">
        <header className="flex items-center gap-3">
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${GROUP_TONE[group]}`}>
            {GROUP_ICON[group]}
          </span>
          <div className="min-w-0">
            <h2 className="text-lg font-semibold text-[var(--ink-primary)]">{copy[`FEATURE_${feature}`]}</h2>
            <p className="text-xs text-[var(--ink-muted)]">{copy.DRAWER_HINT}</p>
          </div>
        </header>
        <div>
          <AiMainCard feature={feature} draft={draft} providers={providers} copy={copy} sourceProviderId={source}
            extra={row.extra === "chatLimit" ? <AiChatLimitField draft={draft} copy={copy} /> : null} />
          <AiFallbackLink copy={copy} />
          <AiBackupCard feature={feature} draft={draft} providers={providers} copy={copy} />
        </div>
      </div>
    </Drawer>
  );
};
