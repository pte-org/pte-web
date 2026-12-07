"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import type { ScoreTemplateResponse } from "@pte/api-client";
import { useLocale, useToast } from "@pte/ui";
import { useSubscriptionsQuery } from "@/features/commercialization/api";
import { errorMessage } from "@/features/examoperations/errorMessage";
import type { AudienceStepProps } from "../components/create-exam/AudienceStep";
import type { ExamDetailsStepProps } from "../components/create-exam/ExamDetailsStep";
import type { ReviewStepProps } from "../components/create-exam/ReviewStep";
import type { SchedulePolicyStepProps } from "../components/create-exam/SchedulePolicyStep";
import { CREATE_EXAM_WIZARD_ERRORS, EXAM_SKILL_OPTIONS } from "../constants";
import type { CreateExamWorkflowInput, ExamSkill } from "../types";
import { composePreflightMessage, ExamPreflightBlockedError } from "../utils/examPreflight";
import { formatExamConflictNames, getExamConflictErrorMessage } from "../utils/examConflictError";
import {
  CREATE_EXAM_STEP_IDS,
  createEmptyExamWorkflow,
  getTemplateSkills,
  type CreateExamStep,
} from "../utils/createExamWizard";
import { useSessionAvailability } from "../api/availability";
import { busyById } from "../utils/busyMembers";
import { fillTemplate } from "../utils/fillTemplate";
import { suggestExamWindow } from "../utils/suggestedExamWindow";
import { useCreateExamAudience } from "./useCreateExamAudience";
import { useCreateExamProctors } from "./useCreateExamProctors";
import { useCreateExamWizardForm } from "./useCreateExamWizardForm";
import { useCreateExamWizardText, type CreateExamWizardText } from "./useCreateExamWizardText";

export interface UseCreateExamWizardViewModelOptions {
  open: boolean;
  activeTemplate?: ScoreTemplateResponse;
  templates?: readonly ScoreTemplateResponse[];
  templateError?: unknown;
  error?: unknown;
}

export interface UseCreateExamWizardViewModelResult {
  step: CreateExamStep;
  effectiveForm: CreateExamWorkflowInput;
  wizardText: CreateExamWizardText;
  stepLabels: { id: string; label: string }[];
  submitMessage?: string;
  detailsStepProps: ExamDetailsStepProps;
  scheduleStepProps: SchedulePolicyStepProps;
  audienceStepProps: AudienceStepProps;
  reviewStepProps: ReviewStepProps;
  validate: () => boolean;
  goToNextStep: () => void;
  goToPreviousStep: () => void;
  goToStep: (step: CreateExamStep) => void;
}

/** The 1-based step that picks students and proctors. */
const AUDIENCE_STEP = (CREATE_EXAM_STEP_IDS.indexOf("audience") + 1) as CreateExamStep;

export function useCreateExamWizardViewModel({
  open,
  activeTemplate,
  templates = [],
  templateError,
  error,
}: UseCreateExamWizardViewModelOptions): UseCreateExamWizardViewModelResult {
  const { t } = useLocale();
  const { showToast } = useToast();
  const { data: subscriptions } = useSubscriptionsQuery();
  // With no platform default the host can still pick one of its own templates.
  const fallbackTemplatePublicId = activeTemplate?.publicId ?? templates[0]?.publicId;
  const initialForm = useMemo(
    () => ({ ...createEmptyExamWorkflow(fallbackTemplatePublicId), ...suggestExamWindow() }),
    [fallbackTemplatePublicId],
  );
  const wizardText = useCreateExamWizardText();
  const localizedSkillOptions = useMemo(
    () =>
      EXAM_SKILL_OPTIONS.map((option) => ({
        ...option,
        label: t(`tenant.createExam.skill.${option.value}`, option.label),
      })),
    [t],
  );
  const localizeError = useCallback(
    (message?: string): string | undefined => {
      if (!message) return message;
      const entry = Object.entries(CREATE_EXAM_WIZARD_ERRORS).find(
        ([, value]) => value === message,
      );
      return entry ? t(`tenant.createExam.error.${entry[0]}`, message) : message;
    },
    [t],
  );

  const onValidationError = useCallback(
    (message: string): void => {
      showToast(localizeError(message) ?? message, { tone: "error" });
    },
    [localizeError, showToast],
  );
  const wizardForm = useCreateExamWizardForm({
    initialForm,
    activeTemplatePublicId: fallbackTemplatePublicId,
    subscriptions,
    onValidationError,
  });
  const {
    form,
    effectiveForm,
    step,
    errors,
    sources,
    update,
    onSourcesChange,
    validate,
    goToNextStep,
    goToPreviousStep,
    setStep,
  } = wizardForm;
  const selectedTemplate =
    templates.find((template) => template.publicId === effectiveForm.templatePublicId) ??
    activeTemplate;
  const templateSkills = useMemo<ExamSkill[]>(
    () => getTemplateSkills(selectedTemplate?.items),
    [selectedTemplate?.items],
  );
  // Who another exam already takes in this exam's window: shown greyed out with the clashing exam.
  const availability = useSessionAvailability({
    opensAt: effectiveForm.opensAt,
    closesAt: effectiveForm.closesAt,
    enabled: open,
  });
  const busyStudents = useMemo(() => busyById(availability.data?.students), [availability.data]);
  const busyProctors = useMemo(() => busyById(availability.data?.proctors), [availability.data]);
  const audience = useCreateExamAudience({
    open,
    sources,
    onSourcesChange,
    busyStudents,
  });
  const proctors = useCreateExamProctors({
    proctors: effectiveForm.proctors ?? [],
    onProctorsChange: (next) => update("proctors", next),
    busyProctors,
  });
  // Picked before the time changed: they must be unticked before going on, never dropped silently.
  const busySelectedCount =
    audience.busySelectedCount +
    proctors.selection.filter((entry) => busyProctors.has(entry.proctorPublicId)).length;
  const goToNextStepIfFree = useCallback((): void => {
    if (step === AUDIENCE_STEP && busySelectedCount > 0) {
      showToast(fillTemplate(wizardText.BUSY_SELECTED, { count: busySelectedCount }), { tone: "error" });
      return;
    }
    goToNextStep();
  }, [busySelectedCount, goToNextStep, showToast, step, wizardText.BUSY_SELECTED]);
  const templateMessage = templateError
    ? errorMessage(templateError, wizardText.NO_TEMPLATE)
    : undefined;
  const summary = !error
    ? undefined
    : error instanceof ExamPreflightBlockedError
      ? composePreflightMessage(
          wizardText.PREFLIGHT_BLOCKED,
          error.issues,
          (issue) =>
            t(
              `tenant.createExam.preflight.${issue}`,
              wizardText.PREFLIGHT_ISSUE_MESSAGES[issue] ?? "",
            ) || undefined,
        )
      : (getExamConflictErrorMessage(error, t) ?? errorMessage(error));
  const submitMessage =
    error instanceof ExamPreflightBlockedError
      ? [
          summary,
          formatExamConflictNames(error.conflicts, t),
          ...error.shortages.map((slot) =>
            wizardText.PREFLIGHT_SHORTAGE_DETAILS.replace("{taskType}", slot.taskType)
              .replace("{required}", String(slot.required))
              .replace("{available}", String(slot.available)),
          ),
        ]
          .filter(Boolean)
          .join(" ")
      : summary;
  const lastReportedError = useRef<unknown>(null);
  useEffect(() => {
    if (!open || !error) {
      lastReportedError.current = null;
      return;
    }
    if (lastReportedError.current === error || !submitMessage) return;
    lastReportedError.current = error;
    showToast(submitMessage, { tone: "error" });
  }, [open, error, submitMessage, showToast]);

  const fieldStepProps: SchedulePolicyStepProps = {
    form,
    errors,
    wizardText,
    onUpdate: update,
    localizeError,
    onValidateField: wizardForm.validateField,
  };
  const detailsStepProps: ExamDetailsStepProps = {
    ...fieldStepProps,
    localizedSkillOptions,
    templateSkills,
    templates,
    activeSubscriptions: audience.activeSubscriptions,
    subscriptionsLoading: audience.subscriptionsLoading,
    planNameById: audience.planNameById,
    templateMessage,
  };
  const audienceStepProps: AudienceStepProps = {
    errors,
    capacity: Number(effectiveForm.capacity) || 0,
    wizardText,
    search: audience.search,
    programFilter: audience.programFilter,
    classFilter: audience.classFilter,
    programOptions: audience.programOptions,
    classOptions: audience.classOptions,
    students: audience.students,
    selectedIds: audience.selectedIds,
    selectedInFilterCount: audience.selectedInFilterCount,
    selectableInFilterCount: audience.selectableInFilterCount,
    busySelectedCount,
    loading: audience.loading,
    onSearchChange: audience.onSearchChange,
    onProgramFilterChange: audience.onProgramFilterChange,
    onClassFilterChange: audience.onClassFilterChange,
    toggleStudent: audience.toggleStudent,
    toggleAllFiltered: audience.toggleAllFiltered,
    clearSelection: audience.clearSelection,
    localizeError,
    proctorPickerProps: {
      search: proctors.search,
      candidates: proctors.candidates,
      selection: proctors.selection,
      loading: proctors.loading,
      busyProctors,
      onSearchChange: proctors.onSearchChange,
      toggleProctor: proctors.toggleProctor,
      clearProctors: proctors.clearProctors,
    },
  };
  const reviewStepProps: ReviewStepProps = {
    form: effectiveForm,
    activeTemplate: selectedTemplate,
    wizardText,
    localizedSkillOptions,
    templateSkills,
    audienceCount: sources.length,
    proctorCount: proctors.selection.length,
    onEditStep: setStep,
  };

  return {
    step,
    effectiveForm,
    wizardText,
    stepLabels: [
      { id: "details", label: wizardText.STEP_DETAILS },
      { id: "schedule", label: wizardText.STEP_SCHEDULE_POLICY },
      { id: "audience", label: wizardText.STEP_AUDIENCE },
      { id: "review", label: wizardText.STEP_REVIEW },
    ],
    submitMessage,
    detailsStepProps,
    scheduleStepProps: fieldStepProps,
    audienceStepProps,
    reviewStepProps,
    validate,
    goToNextStep: goToNextStepIfFree,
    goToPreviousStep,
    goToStep: setStep,
  };
}
