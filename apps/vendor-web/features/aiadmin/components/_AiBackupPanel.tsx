"use client";

import { useState, type ReactElement } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { Button, DashboardPanel, PencilIcon } from "@pte/ui";
import { MODEL_NAME_PATTERN, fill, type AiConfigCopy } from "../aiConfigConstants";
import { AiConnectionEditor } from "./_AiConnectionEditor";
import { ModelInput } from "./_ModelInput";

interface AiBackupPanelProps {
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
}

const LABEL = "text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]";

interface BackupPictureFieldProps {
  providers: readonly AiProviderResponse[];
  providerId: string | null;
  value: string;
  copy: AiConfigCopy;
  onChange: (value: string) => void;
}

const BackupPictureField = ({ providers, providerId, value, copy, onChange }: BackupPictureFieldProps): ReactElement => {
  const provider = providers.find((candidate) => candidate.id === providerId);
  return (
    <div className="md:w-1/2 md:pr-1.5">
      <ModelInput label={copy.PICTURE_MODEL} feature="BACKUP_PICTURE" providerId={provider?.id ?? null}
        target={provider} value={value} copy={copy} onChange={onChange} />
    </div>
  );
};

/** The one shared backup: URL, key and text model like any feature, plus an optional picture model. */
export const AiBackupPanel = ({ bindings, providers, copy }: AiBackupPanelProps): ReactElement => {
  const text = bindings.find((binding) => binding.feature === "BACKUP_TEXT");
  const picture = bindings.find((binding) => binding.feature === "BACKUP_PICTURE");
  const provider = providers.find((candidate) => candidate.id === text?.providerId);
  const sameAsMain = bindings.some((binding) => binding.backupState === "SAME_AS_MAIN");
  const [editing, setEditing] = useState(false);
  const [pictureModel, setPictureModel] = useState("");
  const pictureValid = pictureModel.trim() === "" || MODEL_NAME_PATTERN.test(pictureModel.trim());

  const start = (): void => {
    setPictureModel(picture?.model ?? "");
    setEditing(true);
  };
  const actions = editing ? null : (
    <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />} onClick={start}>{copy.EDIT}</Button>
  );

  return (
    <DashboardPanel title={copy.SECTION_backup} actions={actions}>
      <div className="space-y-4">
        <p className="text-sm text-[var(--ink-secondary)]">{copy.BACKUP_DESCRIPTION}</p>
        {editing ? (
          <AiConnectionEditor feature="BACKUP_TEXT" providers={providers} copy={copy} onDone={() => setEditing(false)}
            target={{ backupPictureModel: pictureModel.trim() || null }} extraValid={pictureValid}
            initial={{ providerId: text?.providerId ?? "", model: text?.model ?? "" }}
            renderExtra={(providerId) => (
              <BackupPictureField providers={providers} providerId={providerId || null} value={pictureModel}
                copy={copy} onChange={setPictureModel} />
            )} />
        ) : (
          <dl className="grid gap-4 md:grid-cols-2">
            <div><dt className={LABEL}>{copy.PROVIDER}</dt><dd className="mt-1 text-sm font-medium">{text?.providerName ?? copy.NOT_SET}</dd></div>
            <div><dt className={LABEL}>{copy.CONNECTION_URL}</dt>
              <dd className="mt-1 break-all font-mono text-xs">
                {provider?.baseUrl ?? copy.NOT_SET}
                {provider?.keySet ? ` · ${fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" })}` : ""}
              </dd></div>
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
