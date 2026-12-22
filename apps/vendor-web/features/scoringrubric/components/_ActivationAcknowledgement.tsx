"use client";
import { useMemo, useState, type ReactElement } from "react";
import { Alert, Button, Checkbox, useLocale } from "@pte/ui";
import type { RubricDiffResponse, RubricStatusRequest, TaskTypeRubricResponse } from "@pte/api-client";
import { canConfirmActivation } from "../versionEditing";
import { traitDisplayName } from "../rubricView";
import { levelTexts } from "../versionDiffGroups";
import type { RubricEditText } from "../versionTypes";
import { VersionDiffPanel } from "./_VersionDiffPanel";

interface AcknowledgementProps {
  diff: RubricDiffResponse;
  /** The active rubric: its traits give the names and the current level texts shown in the diff. */
  activeRubrics: readonly TaskTypeRubricResponse[];
  pending: boolean;
  text: RubricEditText;
  onConfirm: (request: RubricStatusRequest) => void;
}

export const ActivationAcknowledgement = ({ diff, activeRubrics, pending, text: T, onConfirm }: AcknowledgementProps): ReactElement => {
  const { locale } = useLocale();
  const [checked, setChecked] = useState(false);
  const traitNames = useMemo(() => new Map(activeRubrics.flatMap((rubric) =>
    rubric.traits.map((trait) => [`${rubric.taskType}.${trait.key}`, traitDisplayName(trait, locale)] as const))), [activeRubrics, locale]);
  const activeLevels = useMemo(() => new Map(activeRubrics.flatMap((rubric) =>
    rubric.traits.map((trait) => [`${rubric.taskType}.${trait.key}`, levelTexts(trait.levels)] as const))), [activeRubrics]);
  const pearsonLevels = useMemo(() => new Map(activeRubrics.flatMap((rubric) =>
    rubric.traits.map((trait) => [`${rubric.taskType}.${trait.key}`, levelTexts(trait.pearsonLevels ?? trait.levels)] as const))), [activeRubrics]);
  const thresholds = useMemo(() => new Map(activeRubrics.flatMap((rubric) => rubric.traits.map((trait) =>
    [`${rubric.taskType}.${trait.key}`, { kind: String(trait.thresholdKind ?? ""), active: trait.thresholds ?? [],
      pearson: trait.pearsonThresholds ?? trait.thresholds ?? [] }] as const))), [activeRubrics]);

  return <div className="space-y-4">
    <Alert tone="info">{T.scopeWarning}</Alert>
    <VersionDiffPanel diff={diff} traitNames={traitNames} activeLevels={activeLevels} pearsonLevels={pearsonLevels} thresholds={thresholds} text={T} />
    {/* Pinned to the dialog's bottom edge, so the confirmation stays in reach however long the diff is. */}
    <div className="sticky bottom-0 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] bg-[var(--surface-card)] py-3">
      <Checkbox label={T.confirm} checked={checked} disabled={pending} onChange={(event) => setChecked(event.target.checked)} />
      <Button disabled={!canConfirmActivation(checked, diff.diffDigest, pending)} onClick={() => onConfirm({ action: "ACTIVATE",
        expectedActiveVersionPublicId: diff.expectedActiveVersionPublicId, confirmedDiffDigest: diff.diffDigest })}>{T.activate}</Button>
    </div>
  </div>;
};
