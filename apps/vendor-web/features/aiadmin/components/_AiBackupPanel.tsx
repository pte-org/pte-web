"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiFeatureBindingResponse, type AiProviderResponse } from "@pte/api-client";
import { Button, DashboardPanel, PencilIcon, Select, useToast } from "@pte/ui";
import { useBindAiBackup } from "../aiConfigApi";
import { MODEL_NAME_PATTERN, type AiConfigCopy } from "../aiConfigConstants";
import { ModelInput } from "./_ModelInput";

interface AiBackupPanelProps {
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
}

const LABEL = "text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]";
const optionalModelValid = (model: string): boolean => model.trim() === "" || MODEL_NAME_PATTERN.test(model.trim());

/** The one shared backup: an OpenAI-compatible provider with a text model and an optional picture model. */
export const AiBackupPanel = ({ bindings, providers, copy }: AiBackupPanelProps): ReactElement => {
  const text = bindings.find((binding) => binding.feature === "BACKUP_TEXT");
  const picture = bindings.find((binding) => binding.feature === "BACKUP_PICTURE");
  const sameAsMain = bindings.some((binding) => binding.backupState === "SAME_AS_MAIN");
  const [editing, setEditing] = useState(false);
  const [providerId, setProviderId] = useState("");
  const [textModel, setTextModel] = useState("");
  const [pictureModel, setPictureModel] = useState("");
  const save = useBindAiBackup();
  const { showToast } = useToast();
  const options = providers.filter((provider) => provider.kind === "OPENAI_COMPATIBLE")
    .map((provider) => ({ value: provider.id, label: provider.name }));

  const start = (): void => {
    setProviderId(text?.providerId ?? "");
    setTextModel(text?.model ?? "");
    setPictureModel(picture?.model ?? "");
    setEditing(true);
  };
  const valid = providerId !== "" && MODEL_NAME_PATTERN.test(textModel.trim()) && optionalModelValid(pictureModel);
  const submit = (): void => save.mutate(
    { providerId, textModel: textModel.trim(), pictureModel: pictureModel.trim() || null },
    {
      onSuccess: () => { setEditing(false); showToast(copy.SAVED, { tone: "success" }); },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
    },
  );

  const actions = editing ? (
    <div className="flex items-center gap-2">
      <Button size="sm" variant="secondary" onClick={() => setEditing(false)} disabled={save.isPending}>{copy.CANCEL}</Button>
      <Button size="sm" onClick={submit} isLoading={save.isPending} disabled={!valid}>{copy.SAVE}</Button>
    </div>
  ) : (
    <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />} onClick={start}>{copy.EDIT}</Button>
  );

  return (
    <DashboardPanel title={copy.SECTION_backup} actions={actions}>
      <div className="space-y-4">
        <p className="text-sm text-[var(--ink-secondary)]">{copy.BACKUP_DESCRIPTION}</p>
        {editing ? (
          <div className="grid gap-3 md:grid-cols-3">
            <Select label={copy.PROVIDER} options={options} value={providerId} placeholder={copy.NOT_SET}
              onChange={(event) => setProviderId(event.target.value)} />
            <ModelInput label={copy.TEXT_MODEL} providerId={providerId || null} value={textModel} copy={copy} onChange={setTextModel} />
            <ModelInput label={copy.PICTURE_MODEL} providerId={providerId || null} value={pictureModel} copy={copy}
              onChange={setPictureModel} />
          </div>
        ) : (
          <dl className="grid gap-4 md:grid-cols-3">
            <div><dt className={LABEL}>{copy.PROVIDER}</dt><dd className="mt-1 text-sm font-medium">{text?.providerName ?? copy.NOT_SET}</dd></div>
            <div><dt className={LABEL}>{copy.TEXT_MODEL}</dt><dd className="mt-1 text-sm font-medium">{text?.model ?? copy.NOT_SET}</dd></div>
            <div><dt className={LABEL}>{copy.PICTURE_MODEL}</dt><dd className="mt-1 text-sm font-medium">{picture?.model ?? copy.NOT_SET}</dd></div>
          </dl>
        )}
        {sameAsMain ? (
          <p className="rounded-lg bg-[var(--surface-subtle)] px-3.5 py-3 text-sm text-[var(--ink-secondary)]">{copy.BACKUP_SAME_WARNING}</p>
        ) : null}
      </div>
    </DashboardPanel>
  );
};
