"use client";

import { useState, type ReactElement } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Alert, Badge, Button, Chip, LoadingState, PageHeader, useDashboardBreadcrumbLabel } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { getScoreTemplateErrorMessage } from "../errorMessage";
import {
  useActivateScoreTemplate,
  useCloneScoreTemplate,
  useScoreTemplate,
  useScoreTemplateFeasibility,
} from "../api";
import { useTaskTypeLabels } from "../useTaskTypeLabels";
import {
  EXAM_TEMPLATE_BASE_PATH,
  SCORE_TEMPLATE_STATUS_LABELS as RAW_SCORE_TEMPLATE_STATUS_LABELS,
  SCORE_TEMPLATE_STATUS_VARIANT,
  SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT,
} from "../constants";
import type { ScoreTemplateStatusFilter } from "../types";
import { ActivateTemplateModal } from "./ActivateTemplateModal";
import { ScoreTemplateItemTable } from "./_ScoreTemplateItemTable";
import { TemplateDurationSummary } from "./TemplateDurationSummary";
import { TemplateInfoPanel } from "./TemplateInfoPanel";

interface ScoreTemplateDetailViewProps {
  publicId: string;
}

/** Read-only — shown for ACTIVE/RETIRED templates. A DRAFT is only ever reached through the editor route. */
export const ScoreTemplateDetailView = ({
  publicId,
}: ScoreTemplateDetailViewProps): ReactElement => {
  const SCORE_TEMPLATE_TEXT = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);
  const statusLabels = useAdminCopy(RAW_SCORE_TEMPLATE_STATUS_LABELS);
  const getTaskLabel = useTaskTypeLabels();
  const router = useRouter();
  const { data: template, isLoading, isError, error } = useScoreTemplate(publicId);
  // The saved time plan, shown read-only beside the template whatever its status.
  const { data: feasibility } = useScoreTemplateFeasibility(publicId);
  const pathname = usePathname();
  useDashboardBreadcrumbLabel(
    pathname,
    template ? `${template.name || template.code} v${template.version}` : undefined,
  );
  const cloneMutation = useCloneScoreTemplate();
  const activateMutation = useActivateScoreTemplate();
  const [isActivateOpen, setIsActivateOpen] = useState(false);

  if (isLoading) {
    return <LoadingState rows={6} />;
  }
  if (isError || !template) {
    return (
      <Alert tone="error">
        {getScoreTemplateErrorMessage(error, SCORE_TEMPLATE_TEXT.LOAD_ERROR)}
      </Alert>
    );
  }

  const status = template.status as ScoreTemplateStatusFilter;

  return (
    <div className="space-y-6">
      <PageHeader
        title={template.name || template.code}
        titleBadge={
          <span className="flex flex-wrap items-center gap-1.5">
            <Chip tone="neutral" outlined size="sm">
              v{template.version}
            </Chip>
            <Badge variant={SCORE_TEMPLATE_STATUS_VARIANT[status] ?? "neutral"}>
              {statusLabels[status] ?? template.status}
            </Badge>
          </span>
        }
        actions={
          <>
            {status === "RETIRED" && (
              <Button variant="primary" onClick={() => setIsActivateOpen(true)}>
                {SCORE_TEMPLATE_TEXT.ACTIVATE_ACTION}
              </Button>
            )}
            <Button
              variant={status === "RETIRED" ? "secondary" : "primary"}
              isLoading={cloneMutation.isPending}
              onClick={() =>
                cloneMutation.mutate(template.publicId, {
                  onSuccess: (draft) => router.push(`${EXAM_TEMPLATE_BASE_PATH}/${draft.publicId}/edit`),
                })
              }
            >
              {SCORE_TEMPLATE_TEXT.CLONE_ACTION}
            </Button>
          </>
        }
      />

      {template.rejectionReason && (
        <Alert tone="warning" title={SCORE_TEMPLATE_TEXT.REJECTION_FEEDBACK_LABEL}>
          {template.rejectionReason}
        </Alert>
      )}

      {cloneMutation.isError && (
        <Alert tone="error">
          {getScoreTemplateErrorMessage(cloneMutation.error, SCORE_TEMPLATE_TEXT.CLONE_ERROR)}
        </Alert>
      )}

      <ScoreTemplateItemTable
        editable={false}
        items={template.items}
        getTaskLabel={getTaskLabel}
        sidePanel={
          <>
            <TemplateInfoPanel template={template} defaultOpen hideIdentity />
            <TemplateDurationSummary
              parts={feasibility?.parts}
              totalMaxSeconds={feasibility?.totalMaxSeconds}
            />
          </>
        }
      />

      <ActivateTemplateModal
        template={isActivateOpen ? template : null}
        isActivating={activateMutation.isPending}
        errorMessage={
          activateMutation.isError
            ? getScoreTemplateErrorMessage(
                activateMutation.error,
                SCORE_TEMPLATE_TEXT.CONCURRENT_MODIFICATION_ERROR,
              )
            : undefined
        }
        onCancel={() => {
          activateMutation.reset();
          setIsActivateOpen(false);
        }}
        onConfirm={(target) =>
          activateMutation.mutate(target.publicId, { onSuccess: () => setIsActivateOpen(false) })
        }
      />
    </div>
  );
};
