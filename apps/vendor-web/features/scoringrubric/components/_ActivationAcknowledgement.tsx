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
  text: RubricEditText;
}

interface ConfirmBarProps {
  diff: RubricDiffResponse;
  pending: boolean;
  text: RubricEditText;
  onConfirm: (request: RubricStatusRequest) => void;
}

/**
 * The tick and the activate button, for the dialog's footer: there it stays in reach however long the diff is, and
 * the diff scrolls above it instead of under it. Keyed by the diff digest, so a new diff needs a new tick.
 */
export const ActivationConfirmBar = ({ diff, pending, text: T, onConfirm }: ConfirmBarProps): ReactElement => {
  const [checked, setChecked] = useState(false);
  return <div className="flex w-full flex-wrap items-center justify-between gap-3">
    <Checkbox label={T.confirm} checked={checked} disabled={pending} onChange={(event) => setChecked(event.target.checked)} />
    <Button disabled={!canConfirmActivation(checked, diff.diffDigest, pending)} onClick={() => onConfirm({ action: "ACTIVATE",
      expectedActiveVersionPublicId: diff.expectedActiveVersionPublicId, confirmedDiffDigest: diff.diffDigest })}>{T.activate}</Button>
  </div>;
};

/** What the approver reads before activating: who the version applies to, and the diff against the active one. */
export const ActivationAcknowledgement = ({ diff, activeRubrics, text: T }: AcknowledgementProps): ReactElement => {
  const { locale } = useLocale();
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
  </div>;
};
