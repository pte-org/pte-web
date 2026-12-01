"use client";

import { useState, type ReactElement } from "react";
import { ApiError, getUserFacingApiErrorMessage, type AiProviderResponse } from "@pte/api-client";
import { Button, Modal, useLocale, useToast } from "@pte/ui";
import { useSaveAiProvider, useTestAiProvider } from "../aiConfigApi";
import { NAME_TAKEN_CODE, fill, type AiConfigCopy } from "../aiConfigConstants";
import { probeReason } from "../aiConfigReasons";
import { presetOf, type AiProviderPreset } from "../aiProviderPresets";
import { useProviderForm } from "../hooks/useProviderForm";
import { AiPresetPicker } from "./_AiPresetPicker";
import { AiProviderFields } from "./_AiProviderFields";

interface AiProviderDialogProps {
  /** The provider being edited, or null to add one. */
  provider: AiProviderResponse | null;
  copy: AiConfigCopy;
  onClose: () => void;
}

interface ProviderFormBodyProps extends AiProviderDialogProps {
  preset: AiProviderPreset;
  onBack: (() => void) | null;
}

/** The form for one service: the key is checked as soon as the admin leaves the field, and saving needs a pass. */
const ProviderFormBody = ({ provider, preset, copy, onClose, onBack }: ProviderFormBodyProps): ReactElement => {
  const form = useProviderForm(provider, preset);
  const test = useTestAiProvider();
  const save = useSaveAiProvider();
  const { locale } = useLocale();
  const { showToast } = useToast();
  const probe = form.probe;

  const check = (): void => {
    if (!form.testable || !form.sensitive || test.isPending) return;
    test.mutate(form.toTest(), {
      onSuccess: form.setProbe,
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.CHECK_ERROR), { tone: "error" }),
    });
  };
  const submit = (): void => save.mutate({ id: provider?.id ?? null, body: form.toRequest() }, {
    onSuccess: () => { showToast(copy.SAVED, { tone: "success" }); onClose(); },
    onError: (error) => {
      if (error instanceof ApiError && error.code === NAME_TAKEN_CODE) {
        form.markNameTaken();
        showToast(copy.NAME_TAKEN, { tone: "error" });
        return;
      }
      showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" });
    },
  });
  const status = test.isPending ? copy.CHECKING
    : probe?.ok ? fill(copy.TEST_OK, { ms: probe.latencyMs })
      : probe ? fill(copy.TEST_FAILED, { reason: probeReason(locale, probe.failureCode) }) : null;

  return (
    <Modal open onClose={onClose} title={provider ? copy.EDIT_PROVIDER : copy.ADD_PROVIDER}
      footer={
        <div className="flex w-full flex-wrap items-center justify-end gap-2">
          {onBack ? <Button variant="secondary" onClick={onBack} disabled={save.isPending}>{copy.BACK}</Button> : null}
          {form.testable && form.sensitive && !probe?.ok ? <Button variant="secondary" onClick={check} isLoading={test.isPending}>{copy.RETEST}</Button> : null}
          <Button variant="secondary" onClick={onClose} disabled={save.isPending}>{copy.CANCEL}</Button>
          <Button onClick={submit} isLoading={save.isPending} disabled={!form.canSave}>{copy.SAVE}</Button>
        </div>
      }>
      <div className="space-y-4">
        <AiProviderFields form={form} provider={provider} copy={copy} onCheck={check} />
        {status ? (
          <p className="rounded-lg bg-[var(--surface-subtle)] px-3.5 py-3 text-sm text-[var(--ink-secondary)]">{status}</p>
        ) : null}
      </div>
    </Modal>
  );
};

/** Adds a provider (pick the service, then paste the key) or edits one, usually to change its key. */
export const AiProviderDialog = ({ provider, copy, onClose }: AiProviderDialogProps): ReactElement => {
  const [preset, setPreset] = useState<AiProviderPreset | null>(provider ? presetOf(provider) : null);
  if (!preset) {
    return (
      <Modal open onClose={onClose} title={copy.PICK_PROVIDER}>
        <AiPresetPicker copy={copy} onPick={setPreset} />
      </Modal>
    );
  }
  return (
    <ProviderFormBody key={preset.id} provider={provider} preset={preset} copy={copy} onClose={onClose}
      onBack={provider ? null : () => setPreset(null)} />
  );
};
