"use client";

import type { ReactElement, ReactNode } from "react";
import type { AiFeature, AiProviderResponse } from "@pte/api-client";
import { Checkbox, Input, ShieldIcon, SlidersIcon } from "@pte/ui";
import { CHAT_DAILY_LIMIT_MAX, CHAT_DAILY_LIMIT_MIN, TEXT_FEATURES, fill, type AiConfigCopy } from "../aiConfigConstants";
import type { CardDraft } from "../hooks/useCardDraft";
import { AiSlotField } from "./_AiSlotField";

const NOTE = "text-xs text-[var(--ink-muted)]";

/** Exam speech backs up only with another account of its own kind; said under its backup. */
const SAME_KIND_ONLY: readonly AiFeature[] = ["SPEECH_SYNTHESIS", "SCORING_AUDIO"];

interface AiConfigCardProps {
  icon: ReactNode;
  /** The icon's tint, from the shared palette: blue for the main side, amber for the backup. */
  tone: string;
  title: string;
  hint: string;
  children: ReactNode;
}

/** One side of a feature in its own card: an icon, a title and what the side is for, then its fields. */
const AiConfigCard = ({ icon, tone, title, hint, children }: AiConfigCardProps): ReactElement => (
  <section className="space-y-4 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] p-4">
    <header className="flex items-center gap-3 border-b border-[var(--shell-border)] pb-3">
      <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${tone}`}>{icon}</span>
      <div className="min-w-0">
        <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{title}</h3>
        <p className={NOTE}>{hint}</p>
      </div>
    </header>
    {children}
  </section>
);

interface AiSideProps {
  feature: AiFeature;
  draft: CardDraft;
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
}

/** The provider and model used first, with the setting saved alongside the line (the chatbot's daily limit). */
export const AiMainCard = ({ feature, draft, providers, copy, sourceProviderId, extra }: AiSideProps & {
  sourceProviderId: string | null;
  extra: ReactNode;
}): ReactElement => (
  <AiConfigCard icon={<SlidersIcon className="h-4 w-4" />} tone="bg-[var(--sky-tint)] text-[var(--sky-action)]"
    title={copy.MAIN_SECTION} hint={copy.MAIN_SECTION_HINT}>
    <AiSlotField feature={feature} side="main" slot={draft.main} sourceProviderId={sourceProviderId} providers={providers}
      copy={copy} onChange={draft.setMain} />
    {feature === "PRACTICE_SCORING_AUDIO" ? <p className={NOTE}>{copy.PRACTICE_AUDIO_HINT}</p> : null}
    {extra}
  </AiConfigCard>
);

/** The line from the main card to the backup: when the backup takes over. */
export const AiFallbackLink = ({ copy }: { copy: AiConfigCopy }): ReactElement => (
  <div className="flex flex-col items-center gap-1 text-xs text-[var(--ink-muted)]">
    <span className="h-3 border-l border-dashed border-[var(--shell-border)]" />
    <span>↓ {copy.FALLBACK_LINK}</span>
    <span className="h-3 border-l border-dashed border-[var(--shell-border)]" />
  </div>
);

/** The feature's own backup; a text feature's can also be saved onto every text feature. */
export const AiBackupCard = ({ feature, draft, providers, copy }: AiSideProps): ReactElement => {
  const mainMissing = feature !== "GENERATION_PICTURE" && draft.main.providerId === "";
  return (
    <AiConfigCard icon={<ShieldIcon className="h-4 w-4" />} tone="bg-[var(--cream-tint)] text-[var(--cream-action)]"
      title={copy.BACKUP_SECTION} hint={copy.BACKUP_SECTION_HINT}>
      {SAME_KIND_ONLY.includes(feature) ? <p className={NOTE}>{copy.BACKUP_SAME_KIND_HINT}</p> : null}
      {mainMissing ? <p className={NOTE}>{copy.BACKUP_NEEDS_MAIN}</p> : (
        <AiSlotField feature={feature} side="backup" slot={draft.backup} sourceProviderId={null} providers={providers}
          copy={copy} onChange={draft.setBackup} />
      )}
      {TEXT_FEATURES.includes(feature) && !mainMissing ? (
        <div className="border-t border-[var(--shell-border)] pt-3">
          <Checkbox label={copy.APPLY_TEXT_BACKUP}
            helperText={draft.backupSharedEverywhere ? copy.APPLY_TEXT_BACKUP_DONE : copy.APPLY_TEXT_BACKUP_HINT}
            checked={draft.shareBackup} disabled={!draft.canShareBackup || draft.backupSharedEverywhere}
            onChange={(event) => draft.setShareBackup(event.target.checked)} />
        </div>
      ) : null}
    </AiConfigCard>
  );
};

/** The chatbot's daily limit, saved with its line. */
export const AiChatLimitField = ({ draft, copy }: { draft: CardDraft; copy: AiConfigCopy }): ReactElement => (
  <Input label={copy.CHAT_DAILY_LIMIT} type="number" min={CHAT_DAILY_LIMIT_MIN} max={CHAT_DAILY_LIMIT_MAX}
    value={draft.chatLimit} helperText={copy.CHAT_DAILY_LIMIT_HINT}
    error={draft.chatLimitValid ? undefined : fill(copy.LIMIT_INVALID, { min: CHAT_DAILY_LIMIT_MIN, max: CHAT_DAILY_LIMIT_MAX })}
    onChange={(event) => draft.setChatLimit(event.target.value)} />
);
