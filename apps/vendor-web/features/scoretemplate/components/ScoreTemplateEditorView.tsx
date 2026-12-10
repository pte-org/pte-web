"use client";

import { useState, type ReactElement } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ApiError,
  type QuestionTypeResponse,
  type ReplaceScoreTemplateItemsRequest,
  type ScoreTemplateFeasibilityResponse,
} from "@pte/api-client";
import {
  Alert,
  ItemPalette,
  LoadingState,
  UnsavedChangesGuard,
  useDashboardBreadcrumbLabel,
  useLeaveAfterSave,
  useLocale,
  useToast,
} from "@pte/ui";
import { translateAdminText, useAdminCopy } from "@/features/i18n/adminCopy";
import { sectionTone } from "@/lib/chipTones";
import {
  useActivateScoreTemplate,
  useSubmitScoreTemplateApproval,
  useReplaceScoreTemplateItems,
  useScoreTemplate,
  useScoreTemplateFeasibility,
} from "../api";
import { useCurrentUser } from "@/features/auth/api";
import { canReviewAcademic } from "@/features/auth/permissions";
import { useTaskTypes } from "@/features/questiontemplate/api";
import {
  createDraftItem,
  findPaletteTypes,
  getAddTaskTypeBlocker,
  taskTypeKeyOf,
} from "../addTaskType";
import {
  EXAM_TEMPLATE_BASE_PATH,
  EXAM_TEMPLATE_SECTIONS,
  PALETTE_DROP_ATTRIBUTE,
  SCORE_TEMPLATE_ALL_TAB,
  PLATFORM_TEMPLATE_POLICY,
  SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT,
  SCORE_TEMPLATE_VALIDATION_FAILED_CODE,
  TASK_TYPE_DRAG_TYPE,
} from "../constants";
import { createDraftSnapshot } from "../draftSnapshot";
import { partTimesOf, partTimesPayload } from "../partTimes";
import { getScoreTemplateErrorMessage } from "../errorMessage";
import { buildPoolIndex } from "../poolAvailability";
import { applyVisibleOrder } from "../reorderSectionItems";
import { describeSkillWeightMismatch } from "../skillWeightTotals";
import { hasUnreadyTaskType } from "../taskTypeReadiness";
import {
  fromDraft,
  toDraft,
  type ScoreTemplateItemDraft,
  type ScoreTemplateResponse,
} from "../types";
import { ActivateTemplateModal } from "./ActivateTemplateModal";
import { ScoreTemplateItemTable } from "./_ScoreTemplateItemTable";
import { TemplateCefrDialog } from "./TemplateCefrDialog";
import { TemplateDurationSummary } from "./TemplateDurationSummary";
import { TemplateInfoPanel } from "./TemplateInfoPanel";
import { TemplateTimeFrameDialog } from "./TemplateTimeFrameDialog";
import { TemplateReadinessSummary } from "./TemplateReadinessSummary";
import { TemplateToolbarActions } from "./TemplateToolbarActions";

interface ScoreTemplateEditorViewProps {
  publicId: string;
}

/** DRAFT only — a template that's ACTIVE/RETIRED is never reachable here in normal navigation (list only links non-DRAFT rows to the detail route), but the backend is the real guard (`ScoreTemplateNotDraftException`, 409). */
export const ScoreTemplateEditorView = ({
  publicId,
}: ScoreTemplateEditorViewProps): ReactElement => {
  const SCORE_TEMPLATE_TEXT = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);
  const { data: template, isLoading, isError, error } = useScoreTemplate(publicId);
  const pathname = usePathname();
  // The breadcrumb's last segment names the template, so the page needs no title of its own.
  useDashboardBreadcrumbLabel(
    pathname,
    template
      ? `${template.code} v${template.version} (${SCORE_TEMPLATE_TEXT.DRAFT_STATUS_LABEL})`
      : undefined,
  );
  const {
    data: questionTypes = [],
    isLoading: isTaskTypesLoading,
    isError: isTaskTypesError,
    error: taskTypesError,
  } = useTaskTypes(true);
  const {
    data: feasibility,
    isLoading: isFeasibilityLoading,
    isError: isFeasibilityError,
  } = useScoreTemplateFeasibility(publicId);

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
  if (isTaskTypesLoading) {
    return <LoadingState rows={6} />;
  }
  if (isTaskTypesError) {
    return (
      <Alert tone="error">
        {getScoreTemplateErrorMessage(taskTypesError, SCORE_TEMPLATE_TEXT.TASK_TYPES_LOAD_ERROR)}
      </Alert>
    );
  }
  if (template.status !== "DRAFT") {
    return <Alert tone="warning">{SCORE_TEMPLATE_TEXT.NOT_DRAFT_ERROR}</Alert>;
  }

  // `key` forces a fresh mount (and fresh useState initializers below) if
  // `publicId` ever changes under this component instead of leaving stale
  // draft state from a previous template — the React-recommended
  // alternative to syncing fetched data into local state via useEffect.
  return (
    <ScoreTemplateEditorForm
      key={template.publicId}
      template={template}
      questionTypes={questionTypes}
      feasibilityReady={feasibility?.ready === true}
      isFeasibilityLoading={isFeasibilityLoading}
      isFeasibilityError={isFeasibilityError}
      feasibility={feasibility}
    />
  );
};

interface ScoreTemplateEditorFormProps {
  template: ScoreTemplateResponse;
  questionTypes: QuestionTypeResponse[];
  feasibilityReady: boolean;
  isFeasibilityLoading: boolean;
  isFeasibilityError: boolean;
  feasibility?: ScoreTemplateFeasibilityResponse;
}

const ScoreTemplateEditorForm = ({
  template,
  questionTypes,
  feasibilityReady,
  isFeasibilityLoading,
  isFeasibilityError,
  feasibility,
}: ScoreTemplateEditorFormProps): ReactElement => {
  const SCORE_TEMPLATE_TEXT = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);
  const { locale } = useLocale();
  const { showToast } = useToast();
  const sectionLabels = useAdminCopy({
    SPEAKING: "Speaking",
    WRITING: "Writing",
    READING: "Reading",
    LISTENING: "Listening",
  });
  // The API's generic validation failure hides which column is off; name it from the on-screen totals.
  const reportError = (error: unknown): void => {
    const mismatch =
      error instanceof ApiError && error.code === SCORE_TEMPLATE_VALIDATION_FAILED_CODE
        ? describeSkillWeightMismatch(items, sectionLabels)
        : null;
    showToast(
      mismatch
        ? `${SCORE_TEMPLATE_TEXT.WEIGHT_TOTAL_MISMATCH} ${mismatch}.`
        : translateAdminText(
            getScoreTemplateErrorMessage(error, SCORE_TEMPLATE_TEXT.SAVE_ERROR),
            locale,
          ),
      { tone: "error" },
    );
  };
  const router = useRouter();
  const { data: currentUser } = useCurrentUser();
  const replaceItemsMutation = useReplaceScoreTemplateItems();
  const activateMutation = useActivateScoreTemplate();
  const submitMutation = useSubmitScoreTemplateApproval();
  const canActivate = canReviewAcademic(currentUser?.roles);
  const leaveAfterSave = useLeaveAfterSave();
  const [name, setName] = useState(template.name);
  const [timeFrameOpen, setTimeFrameOpen] = useState(false);
  const [cefrOpen, setCefrOpen] = useState(false);
  const [items, setItems] = useState<ScoreTemplateItemDraft[]>(() => template.items.map(toDraft));
  const [partTimes, setPartTimes] = useState(() => partTimesOf(template));
  // What the server holds right now; anything different on screen is unsaved.
  const [savedSnapshot, setSavedSnapshot] = useState(() =>
    createDraftSnapshot(template.name, template.items.map(toDraft), partTimesOf(template)),
  );
  const hasUnsavedChanges = createDraftSnapshot(name, items, partTimes) !== savedSnapshot;
  const [activateTarget, setActivateTarget] = useState<ScoreTemplateResponse | null>(null);
  const [nameError, setNameError] = useState<string>();
  // The tab the "add task type" dialog was opened from; `null` keeps it closed.
  const taskTypeKey = taskTypeKeyOf;

  const handleItemChange = (
    index: number,
    field: keyof ScoreTemplateItemDraft,
    value: string,
  ): void => {
    setItems((current) =>
      current.map((item, i) =>
        i !== index
          ? item
          : field === "taskTypeKey"
            ? { ...item, taskTypeKey: value, taskType: value }
            : { ...item, [field]: value },
      ),
    );
  };

  const handleReorderItems = (orderedTaskTypeKeys: string[]): void => {
    setItems((current) => applyVisibleOrder(current, orderedTaskTypeKeys));
  };

  // `items`/`name` are local form state, initialized once from the template
  // prop at mount — a successful save's response (with server-recomputed
  // fields like `overallWeight`) never reaches them on its own, since
  // react-query refetching the underlying query does not re-run this
  // component's `useState` initializers. Synced back in explicitly here so
  // the on-screen values (Overall %) reflect what was actually just saved.
  const applySavedTemplate = (saved: ScoreTemplateResponse): void => {
    const savedItems = saved.items.map(toDraft);
    setName(saved.name);
    setItems(savedItems);
    setPartTimes(partTimesOf(saved));
    setSavedSnapshot(createDraftSnapshot(saved.name, savedItems, partTimesOf(saved)));
  };

  const savePayload = (): { publicId: string; payload: ReplaceScoreTemplateItemsRequest } => ({
    publicId: template.publicId,
    payload: {
      name,
      items: items.map(fromDraft),
      templatePolicy: PLATFORM_TEMPLATE_POLICY,
      ...partTimesPayload(partTimes),
    },
  });

  const handleSaveDraft = (): void => {
    if (!name.trim()) {
      setNameError(SCORE_TEMPLATE_TEXT.NAME_REQUIRED);
      showToast(SCORE_TEMPLATE_TEXT.NAME_REQUIRED, { tone: "error" });
      return;
    }
    // A template with no task type cannot be used, so say what is missing when the user saves it.
    if (items.length === 0) {
      showToast(SCORE_TEMPLATE_TEXT.READINESS_EMPTY, { tone: "error" });
      return;
    }
    replaceItemsMutation.mutate(
      savePayload(),
      {
        onError: reportError,
        onSuccess: (saved) => {
          applySavedTemplate(saved);
          showToast(SCORE_TEMPLATE_TEXT.TEMPLATE_SAVED, { tone: "success" });
          leaveAfterSave.settle();
        },
      },
    );
  };

  // Activate always saves the on-screen state first — the confirmation
  // modal's `target` is only ever the publicId/code/version (those never
  // change from an edit), never a stand-in for the current `name`/`items`
  // state, which is why this can't just call activateMutation directly.
  // Failed requests keep the editor and confirmation open so edits are retained.
  const handleActivateConfirmed = (target: ScoreTemplateResponse): void => {
    replaceItemsMutation.mutate(
      savePayload(),
      {
        onSuccess: (saved) => {
          // Sync the just-saved (server-recomputed) values back into local
          // state before proceeding — if `activate` below then fails, the
          // form stays on screen showing what's actually in the DB now,
          // not stale pre-save values.
          applySavedTemplate(saved);
          activateMutation.mutate(target.publicId, {
            onSuccess: () => {
              setActivateTarget(null);
              router.push(`${EXAM_TEMPLATE_BASE_PATH}/${target.publicId}`);
            },
            onError: reportError,
          });
        },
        onError: reportError,
      },
    );
  };

  // Saves what is on screen first, so the reviewed version is exactly what the author sees.
  const handleSubmitApproval = (): void => {
    replaceItemsMutation.mutate(savePayload(), {
      onSuccess: (saved) => {
        applySavedTemplate(saved);
        submitMutation.mutate(template.publicId, {
          onSuccess: () => {
            showToast(SCORE_TEMPLATE_TEXT.APPROVAL_SUBMITTED, { tone: "success" });
            router.push(`${EXAM_TEMPLATE_BASE_PATH}/${template.publicId}`);
          },
          onError: reportError,
        });
      },
      onError: reportError,
    });
  };

  const handleAddType = (type: QuestionTypeResponse): void => {
    setItems((current) =>
      current.some((item) => item.taskTypeKey === taskTypeKey(type))
        ? current
        : [...current, createDraftItem(type, current.length + 1)],
    );
  };

  // Why the palette is empty: nothing is left in the section, or the catalog offers nothing to add.
  const paletteEmptyText = (activeTab: string): string => {
    if (activeTab === SCORE_TEMPLATE_ALL_TAB) return SCORE_TEMPLATE_TEXT.PALETTE_ALL_USED;
    const blocker = getAddTaskTypeBlocker(questionTypes, items, activeTab);
    return blocker ? SCORE_TEMPLATE_TEXT[blocker] : SCORE_TEMPLATE_TEXT.NO_TYPES_TO_ADD;
  };

  const handleRemoveType = (index: number): void => {
    setItems((current) =>
      current
        .filter((_, itemIndex) => itemIndex !== index)
        .map((item, itemIndex) => ({ ...item, sequence: itemIndex + 1 })),
    );
  };

  const activeCatalogTypes = questionTypes.filter((type) => type.active);
  const selectedTypeUnavailable =
    items.some(
      (item) =>
        !questionTypes.some((type) => taskTypeKey(type) === item.taskTypeKey) ||
        !questionTypes.some((type) => taskTypeKey(type) === item.taskTypeKey && type.active),
    ) || hasUnreadyTaskType(items, questionTypes);
  const canActivateFromCatalog =
    new Set(items.map((item) => item.taskTypeKey)).size === items.length &&
    items.length > 0 &&
    activeCatalogTypes.length > 0 &&
    !selectedTypeUnavailable &&
    !isFeasibilityLoading &&
    !isFeasibilityError &&
    feasibilityReady;
  const handleOpenActivate = (): void => {
    setActivateTarget(template);
  };

  return (
    <div className="space-y-6">
      <TemplateReadinessSummary
        items={items}
        questionTypes={questionTypes}
        feasibility={feasibility}
        loading={isFeasibilityLoading}
        failed={isFeasibilityError}
      />

      <ScoreTemplateItemTable
        editable
        items={items}
        pool={feasibility ? buildPoolIndex(feasibility) : undefined}
        onChange={handleItemChange}
        onReorder={handleReorderItems}
        onRemove={handleRemoveType}
        sidePanel={
          <>
            <TemplateInfoPanel
              template={template}
              defaultOpen={false}
              name={name}
              nameError={nameError}
              onNameChange={(value) => {
                setName(value);
                setNameError(undefined);
              }}
            />
            <TemplateDurationSummary
              parts={feasibility?.parts}
              totalMaxSeconds={feasibility?.totalMaxSeconds}
              partTimes={partTimes}
              onPartTimesChange={setPartTimes}
            />
          </>
        }
        renderToolbarAction={() => (
          <TemplateToolbarActions
            onSave={handleSaveDraft}
            hasChanges={hasUnsavedChanges}
            onOpenTimeFrame={() => setTimeFrameOpen(true)}
            onOpenCefrMix={() => setCefrOpen(true)}
            isSaving={replaceItemsMutation.isPending || submitMutation.isPending}
            canActivate={canActivate}
            isActivatable={canActivateFromCatalog}
            isApproved={Boolean(template.approvedAt) && !hasUnsavedChanges}
            onActivate={handleOpenActivate}
            onSubmitApproval={handleSubmitApproval}
          />
        )}
        renderEmptyAction={() => (
          <p className="text-sm text-[var(--ink-muted)]">{SCORE_TEMPLATE_TEXT.DROP_HINT}</p>
        )}
        renderPalette={(activeTab) => (
          <ItemPalette
            title={SCORE_TEMPLATE_TEXT.PALETTE_TITLE}
            hint={SCORE_TEMPLATE_TEXT.PALETTE_HINT}
            addLabel={SCORE_TEMPLATE_TEXT.ADD_TYPE}
            emptyText={paletteEmptyText(activeTab)}
            entries={findPaletteTypes(
              questionTypes,
              items,
              activeTab,
              EXAM_TEMPLATE_SECTIONS,
              SCORE_TEMPLATE_ALL_TAB,
            ).map((type) => ({
              id: taskTypeKey(type),
              label: type.displayName,
              section: type.section,
            }))}
            grouped={activeTab === SCORE_TEMPLATE_ALL_TAB}
            sectionLabel={(section) =>
              sectionLabels[section as keyof typeof sectionLabels] ?? section
            }
            sectionTone={sectionTone}
            dragType={TASK_TYPE_DRAG_TYPE}
            dropAttribute={PALETTE_DROP_ATTRIBUTE}
            onAdd={(key) => {
              const type = questionTypes.find((candidate) => taskTypeKey(candidate) === key);
              if (type) handleAddType(type);
            }}
          />
        )}
        onDropTaskType={(key) => {
          const type = questionTypes.find((candidate) => taskTypeKey(candidate) === key);
          if (type) handleAddType(type);
        }}
      />

      <TemplateTimeFrameDialog
        open={timeFrameOpen}
        onClose={() => setTimeFrameOpen(false)}
        template={template}
      />

      <TemplateCefrDialog open={cefrOpen} onClose={() => setCefrOpen(false)} template={template} />

      <UnsavedChangesGuard
        isDirty={hasUnsavedChanges}
        onSaveAndLeave={(proceed) => leaveAfterSave.request(proceed, handleSaveDraft)}
        isSaving={replaceItemsMutation.isPending}
        onNavigate={(href) => router.push(href)}
      />

      <ActivateTemplateModal
        template={activateTarget}
        isActivating={replaceItemsMutation.isPending || activateMutation.isPending}
        onCancel={() => setActivateTarget(null)}
        onConfirm={handleActivateConfirmed}
      />
    </div>
  );
};
