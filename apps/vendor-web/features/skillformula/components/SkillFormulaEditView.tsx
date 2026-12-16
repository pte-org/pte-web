"use client";

import type { ReactElement } from "react";
import { ErrorState, LoadingState } from "@pte/ui";
import { useCurrentUser } from "@/features/auth/api";
import { useSkillFormulaVersion } from "../api";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import { formulaActions } from "../permissions";
import { SkillFormulaEditor } from "./SkillFormulaEditor";
import { SkillFormulaView } from "./SkillFormulaView";

/** The editor, for a version that can still change and someone who may change it; otherwise the read-only page. */
export const SkillFormulaEditView = ({ id }: { id: string }): ReactElement => {
  const { messages: M } = useSkillFormulaText();
  const query = useSkillFormulaVersion(id);
  const current = useCurrentUser();

  if (query.isLoading || current.isLoading) return <LoadingState rows={5} />;
  if (!query.data) return <ErrorState title={M.loadError} />;

  const actions = formulaActions(query.data.status, current.data?.roles ?? [], false);
  return actions.edit
    ? <SkillFormulaEditor key={id} version={query.data} mayDiscard={actions.discard} />
    : <SkillFormulaView id={id} />;
};
