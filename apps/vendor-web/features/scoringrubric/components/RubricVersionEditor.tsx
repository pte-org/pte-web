"use client";
import { useState, type ReactElement } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Alert, ErrorState, Select, TabPanel, Tabs, UnsavedChangesGuard, useDashboardBreadcrumbLabel, useLeaveAfterSave, useLocale } from "@pte/ui";
import type { RubricStatusRequest, RubricVersionResponse, TaskTypeRubricResponse } from "@pte/api-client";
import { useCurrentUser } from "@/features/auth/api";
import { useCreateRubricVersion, useUpdateRubricVersion, useRubricVersionStatus } from "../versionApi";
import { parametersFromRubrics, parametersLookValid, versionActions } from "../versionEditing";
import { SCORING_RUBRIC_BASE_PATH } from "../constants";
import { RUBRIC_EDIT_TEXT, versionEditHref } from "../versionConstants";
import { rubricVersionError } from "../versionErrorMessage";
import { TraitWeightEditor } from "./_TraitWeightEditor";
import { LevelTextEditor } from "./_LevelTextEditor";
import { FormBandEditor } from "./_FormBandEditor";
import { VersionStatusBar } from "./_VersionStatusBar";
import { ActivateConfirmDialog } from "./_ActivateConfirmDialog";
import { RejectDialog } from "./_RejectDialog";
import { ActivationHistory } from "./_ActivationHistory";
import { VersionInfoPanel } from "./_VersionInfoPanel";
import { useTaskTypeName } from "../hooks/useTaskTypeName";
import { useScoringRubricText } from "../hooks/useScoringRubricText";

const EDITOR_TABS_ID = "rubric-version-editor-tabs";
interface RubricVersionEditorProps { version: RubricVersionResponse; rubrics: TaskTypeRubricResponse[] }
export const RubricVersionEditor = ({ version, rubrics }: RubricVersionEditorProps): ReactElement => {
  const { locale } = useLocale();
  const T = RUBRIC_EDIT_TEXT[locale === "vi" ? "vi" : "en"];
  const router = useRouter();
  const taskName = useTaskTypeName();
  const { codeLabel } = useScoringRubricText();
  const current = useCurrentUser();
  const leaveAfterSave = useLeaveAfterSave();
  const [parameters, setParameters] = useState(() => parametersFromRubrics(rubrics));
  const [baseline, setBaseline] = useState(() => JSON.stringify(parameters));
  // Capture the version that produced this editor, not a background query's newer lock version.
  const [expectedLockVersion, setExpectedLockVersion] = useState(version.lockVersion ?? 0);
  const pathname = usePathname();
  useDashboardBreadcrumbLabel(pathname, `${T.title} ${version.versionNo}`);
  const [selected, setSelected] = useState(rubrics.find((task) => task.traits.length)?.taskType ?? "");
  const [tab, setTab] = useState<"criteria" | "info">("criteria");
  const [dialog, setDialog] = useState<"ACTIVATE" | "REJECT" | null>(null);
  const update = useUpdateRubricVersion(version.publicId);
  const create = useCreateRubricVersion();
  const status = useRubricVersionStatus(version.publicId);
  const roles = current.data?.roles ?? [];
  const actions = versionActions(version.status, roles, version.authorUserPublicId === current.data?.publicId);
  const author = versionActions("DRAFT", roles, false).edit;
  const dirty = JSON.stringify(parameters) !== baseline;
  const valid = parametersLookValid(parameters, rubrics);
  const busy = update.isPending || create.isPending || status.isPending;
  const error = update.error ?? create.error ?? status.error;
  const message = error ? rubricVersionError(error, T) : null;
  const rubric = rubrics.find((entry) => entry.taskType === selected);
  const value = parameters.taskTypes[selected];
  const [traitKey, setTraitKey] = useState<string | undefined>(undefined);
  const withLevels = rubric?.traits.filter((trait) => trait.levels.length > 0 || (trait.pearsonLevels?.length ?? 0) > 0) ?? [];
  const trait = withLevels.find((entry) => entry.key === traitKey) ?? withLevels[0];
  const setTask = (changed: typeof value): void => setParameters({ ...parameters, taskTypes: { ...parameters.taskTypes, [selected]: changed } });
  const save = (): void => update.mutate({ parameters, expectedLockVersion }, { onSuccess: (saved) => {
    setExpectedLockVersion(saved.lockVersion ?? expectedLockVersion);
    setBaseline(JSON.stringify(parameters));
    leaveAfterSave.settle();
  } });
  const change = (request: RubricStatusRequest): void => status.mutate(request, { onSuccess: () => {
    setDialog(null);
    if (request.action === "DISCARD") router.push(SCORING_RUBRIC_BASE_PATH);
  } });
  // Saving a rejected version reopens it as a draft on the server; only then can it be submitted again.
  const resubmit = (): void => update.mutate({ parameters, expectedLockVersion }, { onSuccess: (saved) => {
    setExpectedLockVersion(saved.lockVersion ?? expectedLockVersion);
    setBaseline(JSON.stringify(parameters));
    change({ action: "SUBMIT" });
  } });
  const action = (action: RubricStatusRequest["action"]): void => {
    status.reset();
    if (action === "ACTIVATE" || action === "REJECT") setDialog(action);
    else if (action === "SUBMIT" && version.status === "REJECTED") resubmit();
    else change({ action });
  };
  return <div className="space-y-5">
    <VersionStatusBar version={version} actions={actions} dirty={dirty} valid={valid} busy={busy} text={T} onSave={save} onAction={action}
      onClone={author ? () => create.mutate({ parameters }, { onSuccess: (created) => router.push(versionEditHref(created.publicId)) }) : undefined} />
    {!valid && <Alert tone="error">{T.invalid}</Alert>}
    {message && <ErrorState title={message} />}
    {version.status === "PENDING" && <Alert>{T.pending}</Alert>}
    {["ACTIVE", "RETIRED"].includes(version.status) && <Alert>{T.readonly}</Alert>}
    {version.rejectionReason && <Alert tone="warning">{version.rejectionReason}</Alert>}
    <Tabs id={EDITOR_TABS_ID} variant="minimal" ariaLabel={T.tabsLabel} value={tab}
      items={[{ id: "criteria", label: T.criteria }, { id: "info", label: T.tabInfo }]}
      onChange={(next) => setTab(next === "info" ? "info" : "criteria")} />
    <TabPanel id={`${EDITOR_TABS_ID}-criteria`} active={tab === "criteria"}>
    <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
      <div className="space-y-5">
        {rubric && value && <>
          <TraitWeightEditor rubric={rubric} value={value} disabled={!actions.edit || busy} text={T}
            selectedKey={trait?.key} onSelect={setTraitKey}
            taskSelector={<Select size="sm" className="w-64 max-w-full" aria-label={T.task} value={selected}
              options={rubrics.filter((entry) => entry.traits.length > 0).map((entry) => ({ value: entry.taskType,
                label: `${entry.skills[0] ? `${codeLabel("skill", entry.skills[0])} · ` : ""}${taskName(entry.taskType)}` }))}
              onChange={(event) => setSelected(event.target.value)} />}
            onChange={setTask} />
          {value.formBands && <FormBandEditor bands={value.formBands} maxBand={rubric.traits.find((trait) => trait.key === "FORM")?.maxScore ?? 0}
            disabled={!actions.edit || busy} text={T} onChange={(bands) => setParameters({ ...parameters,
              taskTypes: { ...parameters.taskTypes, [selected]: { ...value, formBands: bands } } })} />}
        </>}
      </div>
      <div className="space-y-5 lg:sticky lg:top-4">
        {rubric && value && trait && <LevelTextEditor key={`${selected}-${trait.key}`} trait={trait}
          traitName={locale === "vi" ? trait.displayNameVi : trait.displayNameEn} value={value} disabled={!actions.edit || busy}
          text={T} onChange={setTask} />}
      </div>
    </div>
    </TabPanel>
    <TabPanel id={`${EDITOR_TABS_ID}-info`} active={tab === "info"}>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <VersionInfoPanel version={version} text={T} />
        <ActivationHistory id={version.publicId} text={T} />
      </div>
    </TabPanel>
    <UnsavedChangesGuard isDirty={dirty} isSaving={update.isPending} onSaveAndLeave={(proceed) => leaveAfterSave.request(proceed, save)}
      onNavigate={(href) => router.push(href)} />
    {dialog === "ACTIVATE" && <ActivateConfirmDialog id={version.publicId} pending={status.isPending} text={T} error={message} onClose={() => setDialog(null)} onConfirm={change} />}
    {dialog === "REJECT" && <RejectDialog pending={status.isPending} text={T} error={message} onClose={() => setDialog(null)} onReject={(reason) => change({ action: "REJECT", reason })} />}
  </div>;
};
