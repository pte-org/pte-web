"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiProviderResponse } from "@pte/api-client";
import { Badge, Button, ConfirmDialog, DashboardPanel, EyeIcon, PencilIcon, TrashIcon, useToast } from "@pte/ui";
import { useDeleteAiProvider } from "../aiConfigApi";
import { fill, type AiConfigCopy } from "../aiConfigConstants";
import { presetOf } from "../aiProviderPresets";
import { AiKeyRevealDialog } from "./_AiKeyRevealDialog";
import { AiProviderDialog } from "./_AiProviderDialog";

interface AiProvidersPanelProps {
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
}

/** The providers the features can use; a provider in use cannot be deleted. */
export const AiProvidersPanel = ({ providers, copy }: AiProvidersPanelProps): ReactElement => {
  // undefined: no dialog; null: adding a provider; a provider: editing it.
  const [editing, setEditing] = useState<AiProviderResponse | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<AiProviderResponse | null>(null);
  const [revealing, setRevealing] = useState<AiProviderResponse | null>(null);
  const remove = useDeleteAiProvider();
  const { showToast } = useToast();

  const confirmDelete = (): void => {
    if (!deleting) return;
    remove.mutate(deleting.id, {
      onSuccess: () => { setDeleting(null); showToast(copy.DELETED, { tone: "success" }); },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
    });
  };

  return (
    <DashboardPanel title={copy.SECTION_providers}
      actions={<Button size="sm" onClick={() => setEditing(null)}>{copy.ADD_PROVIDER}</Button>}>
      <ul className="divide-y divide-[var(--shell-border)]">
        {providers.map((provider) => (
          <li key={provider.id} className="flex flex-col gap-2 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-sm font-semibold text-[var(--ink-primary)]">{provider.name}</span>
                <Badge variant="info">{presetOf(provider).label || copy[`KIND_${provider.kind}`]}</Badge>
                <Badge variant={provider.usedBy.length > 0 ? "success" : "neutral"}>
                  {provider.usedBy.length > 0 ? fill(copy.IN_USE, { count: provider.usedBy.length }) : copy.UNUSED}
                </Badge>
              </div>
              <p className="break-all font-mono text-xs text-[var(--ink-muted)]">
                {[provider.baseUrl ?? provider.region, provider.keySet ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY]
                  .filter(Boolean).join(" · ")}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Button size="sm" variant="secondary" leftIcon={<EyeIcon className="h-3.5 w-3.5" />}
                disabled={!provider.keySet} onClick={() => setRevealing(provider)}>{copy.VIEW_KEY}</Button>
              <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />}
                onClick={() => setEditing(provider)}>{copy.CHANGE_KEY}</Button>
              <span title={provider.usedBy.length > 0 ? copy.DELETE_IN_USE : undefined}>
                <Button size="sm" variant="secondary" leftIcon={<TrashIcon className="h-3.5 w-3.5" />}
                  disabled={provider.usedBy.length > 0} onClick={() => setDeleting(provider)}>{copy.DELETE}</Button>
              </span>
            </div>
          </li>
        ))}
      </ul>
      {revealing ? <AiKeyRevealDialog provider={revealing} copy={copy} onClose={() => setRevealing(null)} /> : null}
      {editing !== undefined ? <AiProviderDialog provider={editing} copy={copy} onClose={() => setEditing(undefined)} /> : null}
      <ConfirmDialog open={deleting !== null} tone="danger" title={copy.DELETE}
        description={fill(copy.DELETE_CONFIRM, { name: deleting?.name ?? "" })} confirmLabel={copy.DELETE}
        cancelLabel={copy.CANCEL} isConfirming={remove.isPending} onConfirm={confirmDelete} onClose={() => setDeleting(null)} />
    </DashboardPanel>
  );
};
