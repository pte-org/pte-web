"use client";

import type { ReactElement } from "react";
import type { ScoreTemplateResponse } from "@pte/api-client";
import { Badge, Chip, InfoPanel, Input, useLocale } from "@pte/ui";
import { useEditorText, useListText } from "../hooks/useTemplateText";

interface HostTemplateInfoPanelProps {
  template: ScoreTemplateResponse;
  /** Only a draft's name can be changed; it is saved with the rest of the draft. */
  editable: boolean;
  name: string;
  onNameChange: (name: string) => void;
}

const formatTimestamp = (instant: string | null | undefined, locale: string): string => {
  if (!instant) return "—";
  const date = new Date(instant);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

/** The template's name, version, status and dates beside its table, as on the platform template screen. */
export const HostTemplateInfoPanel = ({
  template,
  editable,
  name,
  onNameChange,
}: HostTemplateInfoPanelProps): ReactElement => {
  const text = useEditorText();
  const listText = useListText();
  const { locale } = useLocale();
  const statusLabel =
    {
      DRAFT: listText.STATUS_DRAFT,
      ACTIVE: listText.STATUS_ACTIVE,
      RETIRED: listText.STATUS_RETIRED,
      PENDING_APPROVAL: listText.STATUS_PENDING_APPROVAL,
    }[template.status] ?? template.status;
  const cefrMix = (template.cefrTargets ?? [])
    .map((target) => `${target.level} ${target.percent}%`)
    .join(" · ");
  const muted = (value: string): ReactElement => (
    <span className="font-normal text-[var(--ink-muted)]">{value}</span>
  );

  return (
    <InfoPanel
      title={text.INFO_TITLE}
      rows={[
        { label: text.INFO_CREATED_BY, value: template.authorName || muted(text.INFO_UNKNOWN) },
        { label: text.INFO_CREATED, value: formatTimestamp(template.createdAt, locale) },
        { label: text.INFO_UPDATED, value: formatTimestamp(template.updatedAt, locale) },
        { label: text.INFO_CEFR_MIX, value: cefrMix || muted(text.INFO_CEFR_MIX_NONE) },
      ]}
    >
      {editable ? (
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
      <div className="flex flex-wrap items-center gap-1.5">
        <Chip tone="neutral" outlined size="sm">
          v{template.version}
        </Chip>
        <Badge variant={template.status === "DRAFT" ? "warning" : "success"}>{statusLabel}</Badge>
        {typeof template.pearsonStandard === "boolean" && (
          <Chip tone={template.pearsonStandard ? "mint" : "cream"} size="sm">
            {template.pearsonStandard ? listText.STANDARD_BADGE : listText.CUSTOMISED_BADGE}
          </Chip>
        )}
      </div>
    </InfoPanel>
  );
};
