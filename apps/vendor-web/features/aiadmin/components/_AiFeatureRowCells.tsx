import type { ReactElement } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { Badge } from "@pte/ui";
import { PICTURE_FEATURE, PICTURE_SOURCE, fill, followsExam, type AiConfigCopy, type AiRow } from "../aiConfigConstants";
import type { CardSettings } from "../hooks/useCardDraft";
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
  followsExam(row.feature) && !binding?.providerId
    ? bindings.find((candidate) => candidate.feature === "SCORING_TEXT") : binding;

const isBound = (row: AiRow, binding: AiFeatureBindingResponse | undefined): boolean =>
  row.feature === PICTURE_FEATURE ? Boolean(binding?.model) : Boolean(binding?.providerId);

/** The chatbot's daily limit, read like a detail of its line. */
const chatLimitText = (settings: CardSettings, copy: AiConfigCopy): string =>
  settings.chatLimit === 0 ? copy.CHAT_DAILY_LIMIT_ZERO : fill(copy.CHAT_DAILY_LIMIT_VALUE, { count: settings.chatLimit });

/** Provider in bold, model under it; the address and masked key show on hover. */
export const ProviderCell = ({ row, binding: own, bindings, providers, settings, copy }: CellProps): ReactElement => {
  const binding = effectiveBinding(row, own, bindings);
  if (!isBound(row, binding)) {
    return <span className="text-sm text-[var(--ink-muted)]">{copy.NOT_SET}</span>;
  }
  const generator = bindings.find((candidate) => candidate.feature === (row.feature === PICTURE_FEATURE ? PICTURE_SOURCE : null));
  const name = binding?.providerName ?? generator?.providerName ?? "";
  const provider = providers.find((candidate) => candidate.id === (binding?.providerId ?? generator?.providerId));
  const detail = provider ? `${provider.baseUrl ?? provider.region ?? ""} · ${provider.keySet
    ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY}` : undefined;
  return (
    <div title={detail} className="min-w-0">
      <p className="truncate text-sm font-semibold text-[var(--ink-primary)]">{name}</p>
      {binding?.model ? <p className="truncate text-xs text-[var(--ink-muted)]">{binding.model}</p> : null}
      {row.extra === "chatLimit" ? <p className="truncate text-xs text-[var(--ink-muted)]">{chatLimitText(settings, copy)}</p> : null}
    </div>
  );
};

/**
 * The feature's own backup: the provider and the model it answers with when the main one fails. A missing backup, or
 * one that repeats the main provider and model (so it never helps), is shown in the warning colour.
 */
export const BackupCell = ({ binding, copy }: Pick<CellProps, "binding" | "copy">): ReactElement => {
  if (!binding?.backupProviderName) {
    return <Badge variant="warning">{copy.BACKUP_NOT_SET}</Badge>;
  }
  const useless = binding.backupState === "SAME_AS_MAIN";
  return (
    <div className="min-w-0" title={useless ? copy.NO_BACKUP_HINT : undefined}>
      <p className={`truncate text-sm font-semibold ${useless ? "text-[var(--cream-action)]" : "text-[var(--ink-primary)]"}`}>
        {binding.backupProviderName}
      </p>
      {binding.backupModel ? <p className="truncate text-xs text-[var(--ink-muted)]">{binding.backupModel}</p> : null}
    </div>
  );
};

/** How the last call went; whether a backup covers the feature is told in the Backup column. */
export const StatusCell = ({ row, binding: own, bindings, copy }: Pick<CellProps, "row" | "binding" | "bindings" | "copy">): ReactElement | null => {
  const binding = effectiveBinding(row, own, bindings);
  if (!isBound(row, binding)) return null;
  return <OutcomeBadge outcome={binding?.lastOutcome ?? null} copy={copy} />;
};
