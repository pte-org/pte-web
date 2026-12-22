"use client";
import { useMemo, useState, type ReactElement } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Alert, ErrorState, TabPanel, Tabs, UnsavedChangesGuard, useDashboardBreadcrumbLabel, useLeaveAfterSave, useLocale } from "@pte/ui";
import type { RubricStatusRequest, RubricVersionResponse, TaskTypeRubricResponse } from "@pte/api-client";
import { useCurrentUser } from "@/features/auth/api";
import { useRubricTaskTypes } from "../api";
import { useCreateRubricVersion, useUpdateRubricVersion, useRubricVersionStatus } from "../versionApi";
import { parametersFromRubrics, parametersLookValid, versionActions } from "../versionEditing";
import { SCORING_RUBRIC_BASE_PATH } from "../constants";
import { RUBRIC_EDIT_TEXT, versionEditHref } from "../versionConstants";
import { rubricVersionError } from "../versionErrorMessage";
import { CriteriaPanel } from "./_CriteriaPanel";
import { ObjectiveRuleEditor } from "./_ObjectiveRuleEditor";
import { ItemFormulaTab } from "./_ItemFormulaTab";
import { VersionStatusBar } from "./_VersionStatusBar";
import { ActivateConfirmDialog } from "./_ActivateConfirmDialog";
import { RejectDialog } from "./_RejectDialog";
import { ActivationHistory } from "./_ActivationHistory";
import { VersionInfoPanel } from "./_VersionInfoPanel";
import { useItemFormulaState } from "../hooks/useItemFormulaState";
import { editedTaskTypes } from "../taskTypePicker";
import { TaskTypePicker } from "./_TaskTypePicker";

const EDITOR_TABS_ID = "rubric-version-editor-tabs";
type EditorTab = "criteria" | "formula" | "info";
interface RubricVersionEditorProps { version: RubricVersionResponse; rubrics: TaskTypeRubricResponse[] }
export const RubricVersionEditor = ({ version, rubrics }: RubricVersionEditorProps): ReactElement => {
  const { locale } = useLocale();
  const T = RUBRIC_EDIT_TEXT[locale === "vi" ? "vi" : "en"];
  const router = useRouter();
  const current = useCurrentUser();
  const leaveAfterSave = useLeaveAfterSave();
  const [parameters, setParameters] = useState(() => parametersFromRubrics(rubrics));
  const active = useRubricTaskTypes();
  const edited = useMemo(() => editedTaskTypes(parameters, active.data ? parametersFromRubrics(active.data) : null),
    [parameters, active.data]);
  const [baseline, setBaseline] = useState(() => JSON.stringify(parameters));
  // Capture the version that produced this editor, not a background query's newer lock version.
  const [expectedLockVersion, setExpectedLockVersion] = useState(version.lockVersion ?? 0);
  const pathname = usePathname();
  useDashboardBreadcrumbLabel(pathname, `${T.title} ${version.versionNo}`);
  const [selected, setSelected] = useState(rubrics.find((task) => task.traits.length)?.taskType ?? "");
  const [tab, setTab] = useState<EditorTab>("criteria");
  const [dialog, setDialog] = useState<"ACTIVATE" | "REJECT" | null>(null);
  const update = useUpdateRubricVersion(version.publicId);
  const create = useCreateRubricVersion();
  const status = useRubricVersionStatus(version.publicId);
  const roles = current.data?.roles ?? [];
  const actions = versionActions(version.status, roles, version.authorUserPublicId === current.data?.publicId);
  const author = versionActions("DRAFT", roles, false).edit;
  const dirty = JSON.stringify(parameters) !== baseline;
  const complete = parametersLookValid(parameters, rubrics);
  const formulas = useItemFormulaState(parameters, rubrics, { editable: actions.edit, selected, open: tab === "formula" });
  const valid = complete && formulas.unchecked.length === 0;
  const busy = update.isPending || create.isPending || status.isPending;
  const error = update.error ?? create.error ?? status.error;
  const message = error ? rubricVersionError(error, T) : null;
  const rubric = rubrics.find((entry) => entry.taskType === selected);
  const value = parameters.taskTypes[selected];
  const [traitKey, setTraitKey] = useState<string | undefined>(undefined);
  const setTask = (changed: typeof value): void => setParameters((before) => ({ ...before, taskTypes: { ...before.taskTypes, [selected]: changed } }));
  // Answer-key task types have a scoring rule but no traits, so only the formula tab lists them.
  const criteriaPicker = <TaskTypePicker rubrics={rubrics.filter((entry) => entry.traits.length > 0)} selected={selected} edited={edited}
    text={T} onSelect={setSelected} />;
  const picker = <TaskTypePicker rubrics={rubrics} selected={selected} edited={edited} text={T} onSelect={setSelected} />;
  const save = (): void => update.mutate({ parameters, expectedLockVersion }, { onSuccess: (saved) => {
    setExpectedLockVersion(saved.lockVersion ?? expectedLockVersion);
    setBaseline(JSON.stringify(parameters));
    leaveAfterSave.settle();
  } });
  // A submit or reject on this page moves the server's lock version on; keep it, or the next save reads as a
  // concurrent change.
  const change = (request: RubricStatusRequest): void => status.mutate(request, { onSuccess: (changed) => {
    setExpectedLockVersion((before) => changed.lockVersion ?? before);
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
    {message && <ErrorState title={message} />}
    {version.status === "PENDING" && <Alert>{T.pending}</Alert>}
    {["ACTIVE", "RETIRED"].includes(version.status) && <Alert>{T.readonly}</Alert>}
    {version.rejectionReason && <Alert tone="warning">{version.rejectionReason}</Alert>}
    <Tabs id={EDITOR_TABS_ID} variant="minimal" ariaLabel={T.tabsLabel} value={tab}
      items={[{ id: "criteria", label: T.criteria }, { id: "formula", label: T.tabFormula }, { id: "info", label: T.tabInfo }]}
      onChange={(next) => setTab(next as EditorTab)} />
    <TabPanel id={`${EDITOR_TABS_ID}-criteria`} active={tab === "criteria"}>
      {criteriaPicker}
      {rubric?.objectiveRule && <Alert>{T.objectiveNoCriteria}</Alert>}
      {rubric && value && !rubric.objectiveRule && <CriteriaPanel rubric={rubric} value={value} disabled={!actions.edit || busy} text={T}
        traitKey={traitKey} onSelectTrait={setTraitKey} onChange={setTask} />}
    </TabPanel>
    <TabPanel id={`${EDITOR_TABS_ID}-formula`} active={tab === "formula"}>
      {picker}
      {rubric && value && (rubric.objectiveRule
        ? <ObjectiveRuleEditor rubric={rubric} value={value} disabled={!actions.edit || busy} text={T} onChange={setTask} />
        : <ItemFormulaTab rubric={rubric} value={value} check={formulas.check} input={formulas.input}
          disabled={!actions.edit} text={T} onChange={setTask} onInput={formulas.setInput} />)}
    </TabPanel>
    <TabPanel id={`${EDITOR_TABS_ID}-info`} active={tab === "info"}>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <VersionInfoPanel version={version} text={T} />
        <ActivationHistory id={version.publicId} text={T} />
      </div>
    </TabPanel>
    <UnsavedChangesGuard isDirty={dirty} isSaving={update.isPending} onSaveAndLeave={valid ? (proceed) => leaveAfterSave.request(proceed, save) : undefined}
      onNavigate={(href) => router.push(href)} />
    {dialog === "ACTIVATE" && <ActivateConfirmDialog id={version.publicId} pending={status.isPending} text={T} error={message} onClose={() => setDialog(null)} onConfirm={change} />}
    {dialog === "REJECT" && <RejectDialog pending={status.isPending} text={T} error={message} onClose={() => setDialog(null)} onReject={(reason) => change({ action: "REJECT", reason })} />}
  </div>;
};
