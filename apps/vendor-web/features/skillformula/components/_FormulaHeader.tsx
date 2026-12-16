"use client";

import type { ReactElement, ReactNode } from "react";
import { Badge, Chip, PageHeader } from "@pte/ui";
import type { SkillFormulaStatus } from "@pte/api-client";
import { FORMULA_STATUS_VARIANTS } from "../constants";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";

interface FormulaHeaderProps {
  title: string;
  versionNo?: number;
  /** Like `versionNo`, absent while the version has not been saved for the first time. */
  status?: SkillFormulaStatus;
  unsaved?: boolean;
  actions?: ReactNode;
}

/** The formula's name with its version and status, and what can be done with it. The breadcrumb leads back to the list. */
export const FormulaHeader = ({ title, versionNo, status, unsaved = false, actions }: FormulaHeaderProps): ReactElement => {
  const { messages: M, label } = useSkillFormulaText();

  return (
    <PageHeader
      title={title}
      titleBadge={
        <span className="inline-flex flex-wrap items-center gap-1.5">
          {versionNo !== undefined && <Chip tone="neutral" outlined size="sm">{`v${versionNo}`}</Chip>}
          {status && <Badge variant={FORMULA_STATUS_VARIANTS[status]}>{label(`status${status}`)}</Badge>}
          {unsaved && <Badge variant="warning">{M.notSaved}</Badge>}
        </span>
      }
      actions={actions}
    />
  );
};
