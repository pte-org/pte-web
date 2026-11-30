"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiFeature, type AiFeatureBindingResponse, type AiProviderResponse } from "@pte/api-client";
import { Button, PencilIcon, Select, useToast } from "@pte/ui";
import { useBindAiFeature } from "../aiConfigApi";
import { MODEL_NAME_PATTERN, fill, requiredKind, takesModel, type AiConfigCopy } from "../aiConfigConstants";
import { ModelInput } from "./_ModelInput";
import { OutcomeBadge } from "./_OutcomeBadge";

interface AiFeatureRowProps {
  feature: AiFeature;
  binding: AiFeatureBindingResponse | undefined;
  providers: readonly AiProviderResponse[];
  /** The generator's provider, whose model list the picture row suggests from. */
  generatorProviderId: string | null;
  copy: AiConfigCopy;
}

const LABEL = "text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]";

const BackupLine = ({ binding, copy }: { binding: AiFeatureBindingResponse; copy: AiConfigCopy }): ReactElement | null => {
  if (binding.backupState === "ACTIVE") {
    return <p className="text-xs text-[var(--ink-muted)]">
      {fill(copy.BACKUP_ACTIVE, { name: binding.backupProviderName ?? "", model: binding.backupModel ?? "" })}
    </p>;
  }
  return binding.backupState === "SAME_AS_MAIN" ? <p className="text-xs text-[var(--ink-muted)]">{copy.BACKUP_SAME_AS_MAIN}</p> : null;
};

/** One feature: its provider and model, read-only until Edit; the picture row takes a model only. */
export const AiFeatureRow = ({ feature, binding, providers, generatorProviderId, copy }: AiFeatureRowProps): ReactElement => {
  const [editing, setEditing] = useState(false);
  const [providerId, setProviderId] = useState("");
  const [model, setModel] = useState("");
  const bind = useBindAiFeature();
  const { showToast } = useToast();
  const pictureOnly = feature === "GENERATION_PICTURE";
  const withModel = takesModel(feature);
  const options = providers.filter((provider) => provider.kind === requiredKind(feature))
    .map((provider) => ({ value: provider.id, label: provider.name }));

  const start = (): void => {
    setProviderId(binding?.providerId ?? "");
    setModel(binding?.model ?? "");
    setEditing(true);
  };
  const valid = (pictureOnly || providerId !== "") && (!withModel || MODEL_NAME_PATTERN.test(model.trim()));
  const save = (): void => bind.mutate(
    { feature, body: { providerId: pictureOnly ? null : providerId, model: withModel ? model.trim() : null } },
    {
      onSuccess: () => { setEditing(false); showToast(copy.SAVED, { tone: "success" }); },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
    },
  );

  return (
    <div className="flex flex-col gap-3 border-t border-[var(--shell-border)] py-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={LABEL}>{copy[`FEATURE_${feature}`]}</span>
          <OutcomeBadge outcome={binding?.lastOutcome ?? null} copy={copy} />
        </div>
        {editing ? (
          <div className="grid gap-3 pt-2 md:grid-cols-2">
            {pictureOnly ? null : <Select label={copy.PROVIDER} options={options} value={providerId}
              placeholder={copy.NOT_SET} onChange={(event) => setProviderId(event.target.value)} />}
            {withModel ? <ModelInput label={copy.MODEL} value={model} copy={copy} onChange={setModel}
              providerId={pictureOnly ? generatorProviderId : providerId || null} /> : null}
          </div>
        ) : (
          <p className="text-sm font-medium text-[var(--ink-primary)]">
            {binding?.providerName ? [binding.providerName, binding.model].filter(Boolean).join(" · ") : copy.NOT_SET}
          </p>
        )}
        {pictureOnly ? <p className="text-xs text-[var(--ink-muted)]">{copy.PICTURE_HINT}</p> : null}
        {binding && !editing ? <BackupLine binding={binding} copy={copy} /> : null}
      </div>
      {editing ? (
        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setEditing(false)} disabled={bind.isPending}>{copy.CANCEL}</Button>
          <Button size="sm" onClick={save} isLoading={bind.isPending} disabled={!valid}>{copy.SAVE}</Button>
        </div>
      ) : (
        <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />} onClick={start}>{copy.EDIT}</Button>
      )}
    </div>
  );
};
