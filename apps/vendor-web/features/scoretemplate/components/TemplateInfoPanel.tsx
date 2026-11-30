"use client";

import type { ReactElement } from "react";
import type { ScoreTemplateResponse } from "@pte/api-client";
import { Badge, Chip, InfoPanel, Input, useLocale } from "@pte/ui";
import { cefrTone } from "../../../lib/chipTones";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import {
  SCORE_TEMPLATE_STATUS_LABELS as RAW_SCORE_TEMPLATE_STATUS_LABELS,
  SCORE_TEMPLATE_STATUS_VARIANT,
  SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT,
} from "../constants";
import type { ScoreTemplateStatusFilter } from "../types";
import { CEFR_MIX_LEVELS } from "../cefrMix";
import { formatTemplateTimestamp } from "../templateInfo";

interface TemplateInfoPanelProps {
  template: ScoreTemplateResponse;
  /** Whether the panel starts open; a draft keeps it closed so the task types stay in view. */
  defaultOpen: boolean;
  /** The draft's name as typed so far; leave out on a locked template, whose name is only shown. */
  name?: string;
  nameError?: string;
  onNameChange?: (name: string) => void;
  /** Leave out the name, version and status: a page that already heads itself with them does not repeat them here. */
  hideIdentity?: boolean;
}

/**
 * The details of an exam template for the admin: its name (editable on a draft), its version and status, who
 * made it and when. An invalid name opens the panel so the error is seen.
 */
export const TemplateInfoPanel = ({
  template,
  defaultOpen,
  name,
  nameError,
  onNameChange,
  hideIdentity = false,
}: TemplateInfoPanelProps): ReactElement => {
  const T = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);
  const statusLabels = useAdminCopy(RAW_SCORE_TEMPLATE_STATUS_LABELS);
  const status = template.status as ScoreTemplateStatusFilter;
  const { locale } = useLocale();
  const author = template.authorName;
  // Shown on every template, not only in a draft's menu: the "full exam" AI preset spreads its questions over it.
  const cefrMix = [...(template.cefrTargets ?? [])]
    .filter((target) => target.percent > 0)
    .sort(
      (a, b) =>
        CEFR_MIX_LEVELS.indexOf(a.level as (typeof CEFR_MIX_LEVELS)[number]) -
        CEFR_MIX_LEVELS.indexOf(b.level as (typeof CEFR_MIX_LEVELS)[number]),
    );

  return (
    <InfoPanel
      title={T.INFO_TITLE}
      defaultOpen={defaultOpen}
      forceOpen={Boolean(nameError)}
      rows={[
        {
          label: T.INFO_CREATED_BY,
          value: author ? (
            <span className="flex items-center justify-end gap-1.5">
              <span
                aria-hidden="true"
                className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--brand-tint)] text-[10px] font-semibold text-[var(--brand-ink)]"
              >
                {author.trim().charAt(0).toUpperCase()}
              </span>
              <span className="truncate">{author}</span>
            </span>
          ) : (
            <span className="font-normal text-[var(--ink-muted)]">{T.INFO_SYSTEM}</span>
          ),
        },
        {
          label: T.INFO_CREATED_AT,
          value: <span className="whitespace-nowrap">{formatTemplateTimestamp(template.createdAt, locale)}</span>,
        },
        {
          label: T.INFO_UPDATED_AT,
          value: <span className="whitespace-nowrap">{formatTemplateTimestamp(template.updatedAt, locale)}</span>,
        },
      ]}
      footer={
        <div className="border-t border-[var(--shell-border)] pt-3">
          <p className="text-xs text-[var(--ink-muted)]">{T.INFO_CEFR_MIX}</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {cefrMix.length > 0 ? (
              cefrMix.map((target) => (
                <Chip key={target.level} tone={cefrTone(target.level)} size="sm" className="justify-center">
                  {`${target.level} ${target.percent}%`}
                </Chip>
              ))
            ) : (
              <span className="text-xs text-[var(--ink-muted)]">{T.INFO_CEFR_MIX_NONE}</span>
            )}
          </div>
        </div>
      }
    >
      {hideIdentity ? null : onNameChange ? (
        <Input
          id="score-template-name"
          label={T.NAME_LABEL}
          error={nameError}
          value={name ?? template.name}
          onChange={(event) => onNameChange(event.target.value)}
        />
      ) : (
        <p className="text-sm font-semibold leading-snug text-[var(--ink-primary)]">
          {template.name}
        </p>
      )}
      {!hideIdentity && (
        <div className="flex flex-wrap items-center gap-1.5">
          <Chip tone="neutral" outlined size="sm">
            v{template.version}
          </Chip>
          <Badge variant={SCORE_TEMPLATE_STATUS_VARIANT[status] ?? "neutral"}>
            {statusLabels[status] ?? template.status}
          </Badge>
        </div>
      )}
    </InfoPanel>
  );
};
