"use client";

import type { ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiProviderResponse } from "@pte/api-client";
import { Button, Modal, useLocale, useToast } from "@pte/ui";
import { useSaveAiProvider, useTestAiProvider } from "../aiConfigApi";
import { fill, probeReason, type AiConfigCopy } from "../aiConfigConstants";
import { useProviderForm } from "../hooks/useProviderForm";
import { AiProviderFields } from "./_AiProviderFields";

interface AiProviderDialogProps {
  /** The provider being edited, or null to add one. */
  provider: AiProviderResponse | null;
  copy: AiConfigCopy;
  onClose: () => void;
}

/** Adds or edits a provider. A new address, region or key is tested and confirmed with the password before saving. */
export const AiProviderDialog = ({ provider, copy, onClose }: AiProviderDialogProps): ReactElement => {
  const form = useProviderForm(provider);
  const test = useTestAiProvider();
  const save = useSaveAiProvider();
  const { locale } = useLocale();
  const { showToast } = useToast();

  const runTest = (): void => test.mutate(form.toTest(), {
    onSuccess: form.setProbe,
    onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });
  const submit = (): void => save.mutate({ id: provider?.id ?? null, body: form.toRequest() }, {
    onSuccess: () => { showToast(copy.SAVED, { tone: "success" }); onClose(); },
    onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });
  const probe = form.probe;

  return (
    <Modal open onClose={onClose} title={provider ? copy.EDIT_PROVIDER : copy.ADD_PROVIDER}
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          <Button variant="secondary" onClick={runTest} isLoading={test.isPending}>{copy.TEST}</Button>
          <Button variant="secondary" onClick={onClose} disabled={save.isPending}>{copy.CANCEL}</Button>
          <Button onClick={submit} isLoading={save.isPending} disabled={!form.canSave}>{copy.SAVE}</Button>
        </div>
      }>
      <div className="space-y-4">
        <AiProviderFields form={form} provider={provider} copy={copy} />
        {probe ? (
          <p className="rounded-lg bg-[var(--surface-subtle)] px-3.5 py-3 text-sm text-[var(--ink-secondary)]">
            {probe.ok
              ? fill(copy.TEST_OK, { ms: probe.latencyMs, model: probe.servedModel ?? "" })
              : fill(copy.TEST_FAILED, { reason: probeReason(locale, probe.failureCode) })}
          </p>
        ) : null}
      </div>
    </Modal>
  );
};
