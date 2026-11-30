import type { ReactElement } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { Badge } from "@pte/ui";
import { BACKED_UP, MODEL_ONLY_OF, fill, followsExam, type AiConfigCopy, type AiRow } from "../aiConfigConstants";
import type { CardSettings } from "../hooks/useCardDraft";
import { extraValue } from "./_AiCardExtras";
import { OutcomeBadge } from "./_OutcomeBadge";

interface CellProps {
  row: AiRow;
  binding: AiFeatureBindingResponse | undefined;
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  settings: CardSettings;
  copy: AiConfigCopy;
}

/**
 * The binding that actually answers for a row: an unset practice slot is answered by the exam's scoring model (and
 * its calls are recorded there), so that is what the row shows.
 */
export const effectiveBinding = (row: AiRow, binding: AiFeatureBindingResponse | undefined,
  bindings: readonly AiFeatureBindingResponse[]): AiFeatureBindingResponse | undefined =>
  row.feature && followsExam(row.feature) && !binding?.providerId
    ? bindings.find((candidate) => candidate.feature === "SCORING_TEXT") : binding;

const isBound = (row: AiRow, binding: AiFeatureBindingResponse | undefined): boolean =>
  row.feature !== null && (MODEL_ONLY_OF[row.feature] ? Boolean(binding?.model) : Boolean(binding?.providerId));

/** Provider in bold, model under it; the address and masked key show on hover. */
export const ProviderCell = ({ row, binding: own, bindings, providers, settings, copy }: CellProps): ReactElement => {
  const binding = effectiveBinding(row, own, bindings);
  if (row.feature === null && row.extra) {
    return <span className="text-sm font-semibold text-[var(--ink-primary)]">{extraValue(row.extra, settings, bindings, providers, copy)}</span>;
  }
  if (!isBound(row, binding)) {
    return <span className="text-sm text-[var(--ink-muted)]">{copy.NOT_SET}</span>;
  }
  const generator = bindings.find((candidate) => candidate.feature === (row.feature && MODEL_ONLY_OF[row.feature]));
  const name = binding?.providerName ?? generator?.providerName ?? "";
  const provider = providers.find((candidate) => candidate.id === (binding?.providerId ?? generator?.providerId));
  const detail = provider ? `${provider.baseUrl ?? provider.region ?? ""} · ${provider.keySet
    ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY}` : undefined;
  return (
    <div title={detail} className="min-w-0">
      <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">{name}</p>
      {binding?.model ? <p className="truncate text-xs text-[var(--ink-muted)]">{binding.model}</p> : null}
      {row.extra ? <p className="truncate text-xs text-[var(--ink-muted)]">{extraValue(row.extra, settings, bindings, providers, copy)}</p> : null}
    </div>
  );
};

/** How the last call went, and a warning when no backup covers the feature. */
export const StatusCell = ({ row, binding: own, bindings, copy }: Pick<CellProps, "row" | "binding" | "bindings" | "copy">): ReactElement | null => {
  const binding = effectiveBinding(row, own, bindings);
  if (!isBound(row, binding) || row.feature === null) return null;
  const uncovered = BACKED_UP.includes(row.feature) && binding?.backupState !== "ACTIVE";
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <OutcomeBadge outcome={binding?.lastOutcome ?? null} copy={copy} />
      {uncovered ? <span title={copy.NO_BACKUP_HINT}><Badge variant="warning">{copy.NO_BACKUP}</Badge></span> : null}
    </span>
  );
};
