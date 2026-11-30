"use client";

import { useState, type ReactElement } from "react";
import type { AiFeature, AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { Button, PencilIcon } from "@pte/ui";
import { fill, followsExam, takesModel, type AiConfigCopy } from "../aiConfigConstants";
import { AiConnectionEditor } from "./_AiConnectionEditor";
import { AiSlotEditor } from "./_AiSlotEditor";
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
const MUTED = "text-xs text-[var(--ink-muted)]";

const BackupLine = ({ binding, copy }: { binding: AiFeatureBindingResponse; copy: AiConfigCopy }): ReactElement | null => {
  if (binding.backupState === "ACTIVE") {
    return <p className={MUTED}>
      {fill(copy.BACKUP_ACTIVE, { name: binding.backupProviderName ?? "", model: binding.backupModel ?? "" })}
    </p>;
  }
  return binding.backupState === "SAME_AS_MAIN" ? <p className={MUTED}>{copy.BACKUP_SAME_AS_MAIN}</p> : null;
};

/** The address and key summary under a text feature, so all three essentials are visible without editing. */
const ConnectionLine = ({ provider, copy }: { provider: AiProviderResponse | undefined; copy: AiConfigCopy }): ReactElement | null =>
  provider?.baseUrl ? (
    <p className="break-all font-mono text-xs text-[var(--ink-muted)]">
      {provider.baseUrl} · {provider.keySet ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY}
    </p>
  ) : null;

/**
 * One feature. A text feature shows and edits its URL, key and model together; Kokoro and Azure pick a stored
 * provider, and the picture row only its model.
 */
export const AiFeatureRow = ({ feature, binding, providers, generatorProviderId, copy }: AiFeatureRowProps): ReactElement => {
  const [editing, setEditing] = useState(false);
  const provider = providers.find((candidate) => candidate.id === binding?.providerId);
  const connection = takesModel(feature) && feature !== "GENERATION_PICTURE";
  const done = (): void => setEditing(false);

  const editor = connection ? (
    <AiConnectionEditor feature={feature} target={{ feature }} providers={providers} copy={copy} onDone={done}
      initial={{ providerId: binding?.providerId ?? "", model: binding?.model ?? "" }} />
  ) : (
    <AiSlotEditor feature={feature} binding={binding} providers={providers} generatorProviderId={generatorProviderId}
      copy={copy} onDone={done} />
  );

  return (
    <div className="flex flex-col gap-3 border-t border-[var(--shell-border)] py-4 first:border-t-0 first:pt-0 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className={LABEL}>{copy[`FEATURE_${feature}`]}</span>
          <OutcomeBadge outcome={binding?.lastOutcome ?? null} copy={copy} />
        </div>
        {editing ? editor : (
          <>
            <p className="text-sm font-medium text-[var(--ink-primary)]">
              {binding?.providerName ? [binding.providerName, binding.model].filter(Boolean).join(" · ")
                : binding?.model ?? (followsExam(feature) ? copy.SAME_AS_EXAM : copy.NOT_SET)}
            </p>
            {connection ? <ConnectionLine provider={provider} copy={copy} /> : null}
            {binding ? <BackupLine binding={binding} copy={copy} /> : null}
          </>
        )}
        {feature === "GENERATION_PICTURE" ? <p className={MUTED}>{copy.PICTURE_HINT}</p> : null}
      </div>
      {editing ? null : (
        <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />}
          onClick={() => setEditing(true)}>{copy.EDIT}</Button>
      )}
    </div>
  );
};
