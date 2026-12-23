"use client";

import { useState, type ReactElement } from "react";
import { Button, Checkbox, ErrorState, LoadingState, Modal } from "@pte/ui";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { useSkillFormulaVersions } from "../api";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import { FormulaSummary } from "./_FormulaSummary";

interface ActivateFormulaDialogProps {
  candidate: SkillFormulaVersionResponse;
  pending: boolean;
  error: string | null;
  onClose: () => void;
  /** Called with the id of the active version the approver was shown. */
  onConfirm: (activeVersionId: string) => void;
}

/** The formula in force beside the one that would replace it, so the approver sees both before deciding. */
export const ActivateFormulaDialog = ({
  candidate, pending, error, onClose, onConfirm,
}: ActivateFormulaDialogProps): ReactElement => {
  const { messages: M, format } = useSkillFormulaText();
  const versions = useSkillFormulaVersions();
  // As on the rubric activation: the approver ticks that both formulas were read before the button works.
  const [checked, setChecked] = useState(false);
  const active = versions.data?.find((version) => version.status === "ACTIVE");
  const sides = [
    ...(active ? [{ title: format("currentFormula", { name: active.name, versionNo: active.versionNo }), version: active }] : []),
    { title: format("newFormula", { name: candidate.name, versionNo: candidate.versionNo }), version: candidate },
  ];

  return (
    <Modal open title={format("activateTitle", { name: candidate.name, versionNo: candidate.versionNo })} onClose={onClose} size="xl"
      isDismissDisabled={pending}
      footer={
        <div className="flex w-full flex-wrap items-center justify-between gap-3">
          <Checkbox label={M.confirmActivation} checked={checked} disabled={pending} onChange={(event) => setChecked(event.target.checked)} />
          <div className="flex items-center gap-2">
            <Button variant="ghost" onClick={onClose} disabled={pending}>{M.cancel}</Button>
            <Button isLoading={pending} disabled={!checked || !active || versions.isFetching} onClick={() => active && onConfirm(active.publicId)}>
              {M.activate}
            </Button>
          </div>
        </div>
      }>
      <div className="space-y-4">
        {versions.isLoading && <LoadingState rows={3} />}
        {versions.isError && <ErrorState title={M.loadError} />}
        {error && <ErrorState title={error} />}
        {sides.map(({ title, version }) => (
          <section key={version.publicId} className="space-y-2 rounded-lg border border-[var(--shell-border)] p-4">
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">{title}</h3>
            <FormulaSummary name={version.name} blocks={version.blocks} expression={version.expression} rounding={version.rounding}
              scaleMin={version.scaleMin} scaleMax={version.scaleMax} />
          </section>
        ))}
      </div>
    </Modal>
  );
};
