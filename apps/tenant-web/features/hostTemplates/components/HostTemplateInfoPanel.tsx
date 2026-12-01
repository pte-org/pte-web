"use client";

import type { ReactElement } from "react";
import type { ScoreTemplateResponse } from "@pte/api-client";
import { Badge, Chip, InfoPanel, Input, useLocale } from "@pte/ui";
import { cefrTone } from "@/lib/chipTones";
import { useEditorText, useListText } from "../hooks/useTemplateText";

interface HostTemplateInfoPanelProps {
  template: ScoreTemplateResponse;
  /** Only a draft's name can be changed; it is saved with the rest of the draft. */
  editable: boolean;
  name: string;
  onNameChange: (name: string) => void;
  /** Leave out the name, version and status: the page already heads itself with them. */
  hideIdentity?: boolean;
}

const formatTimestamp = (instant: string | null | undefined, locale: string): string => {
  if (!instant) return "—";
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return "—";
  const tag = locale === "vi" ? "vi-VN" : "en-GB";
  const day = new Intl.DateTimeFormat(
    tag,
    locale === "vi" ? { day: "2-digit", month: "2-digit", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" },
  ).format(date);
  const time = new Intl.DateTimeFormat(tag, { hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return `${day} · ${time}`;
};

/** Version, status and the standard/customised mark of a template, as the page header and the info panel show them. */
export const HostTemplateBadges = ({ template }: { template: ScoreTemplateResponse }): ReactElement => {
  const listText = useListText();
  const statusLabel =
    {
      DRAFT: listText.STATUS_DRAFT,
      ACTIVE: listText.STATUS_ACTIVE,
      RETIRED: listText.STATUS_RETIRED,
      PENDING_APPROVAL: listText.STATUS_PENDING_APPROVAL,
    }[template.status] ?? template.status;
  return (
    <span className="flex flex-wrap items-center gap-1.5">
      <Chip tone="neutral" outlined size="sm">
        v{template.version}
      </Chip>
      <Badge variant={template.status === "DRAFT" ? "warning" : "success"}>{statusLabel}</Badge>
      {typeof template.pearsonStandard === "boolean" && (
        <Chip tone={template.pearsonStandard ? "mint" : "cream"} size="sm">
          {template.pearsonStandard ? listText.STANDARD_BADGE : listText.CUSTOMISED_BADGE}
        </Chip>
      )}
    </span>
  );
};

/** The template's name, version, status and dates beside its table, as on the platform template screen. */
export const HostTemplateInfoPanel = ({
  template,
  editable,
  name,
  onNameChange,
  hideIdentity = false,
}: HostTemplateInfoPanelProps): ReactElement => {
  const text = useEditorText();
  const { locale } = useLocale();
  const cefrMix = template.cefrTargets ?? [];
  const muted = (value: string): ReactElement => (
    <span className="font-normal text-[var(--ink-muted)]">{value}</span>
  );

  return (
    <InfoPanel
      title={text.INFO_TITLE}
      rows={[
        { label: text.INFO_CREATED_BY, value: template.authorName || muted(text.INFO_SYSTEM) },
        {
          label: text.INFO_CREATED,
          value: <span className="whitespace-nowrap">{formatTimestamp(template.createdAt, locale)}</span>,
        },
        {
          label: text.INFO_UPDATED,
          value: <span className="whitespace-nowrap">{formatTimestamp(template.updatedAt, locale)}</span>,
        },
      ]}
      footer={
        <div className="border-t border-[var(--shell-border)] pt-3">
          <p className="text-xs text-[var(--ink-muted)]">{text.INFO_CEFR_MIX}</p>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {cefrMix.length > 0 ? (
              cefrMix.map((target) => (
                <Chip key={target.level} tone={cefrTone(target.level)} size="sm" className="justify-center">
                  {`${target.level} ${target.percent}%`}
                </Chip>
              ))
            ) : (
              muted(text.INFO_CEFR_MIX_NONE)
            )}
          </div>
        </div>
      }
    >
      {hideIdentity ? null : editable ? (
        <Input
          id="host-template-name"
          label={text.NAME_LABEL}
          value={name}
          maxLength={200}
          onChange={(event) => onNameChange(event.target.value)}
        />
      ) : (
        <p className="text-sm font-semibold leading-snug text-[var(--ink-primary)]">{name}</p>
      )}
      {!hideIdentity && <HostTemplateBadges template={template} />}
    </InfoPanel>
  );
};
