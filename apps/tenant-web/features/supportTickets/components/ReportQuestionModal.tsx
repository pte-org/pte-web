"use client";

import { useState, type FormEvent, type ReactElement } from "react";
import { Modal, Select, Textarea, useLocale, useToastOnChange } from "@pte/ui";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { useExamQuestionText } from "@/features/exams/hooks/useExamQuestionText";
import { useReportQuestion } from "../api";

interface ReportQuestionModalProps {
  questionPublicId: string;
  /** Where the question was seen, e.g. the exam and question number; sent with the report. */
  context: string;
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const FORM_ID = "report-question-form";
const MAX_DESCRIPTION_LENGTH = 2000;
const REPORT_TYPES = ["ANSWER", "CONTENT", "MEDIA", "CEFR", "OTHER"] as const;
type ReportType = (typeof REPORT_TYPES)[number];

export const ReportQuestionModal = ({
  questionPublicId,
  context,
  open,
  onClose,
  onSuccess,
}: ReportQuestionModalProps): ReactElement => {
  const { t } = useLocale();
  const text = useExamQuestionText();
  const [type, setType] = useState<ReportType>("ANSWER");
  const [description, setDescription] = useState("");
  // The type and place go first in the description, where the support team already reads every ticket.
  const prefix = `[${text(`reportType_${type}`)}] ${context}\n`;
  const maxLength = MAX_DESCRIPTION_LENGTH - prefix.length;
  const report = useReportQuestion(questionPublicId);
  useToastOnChange(report.error, getUserFacingApiErrorMessage(report.error), "error");

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!description.trim() || description.length > maxLength) return;
    report.mutate(prefix + description.trim(), {
      onSuccess: () => {
        setDescription("");
        report.reset();
        onSuccess();
      },
    });
  };

  const handleClose = (): void => {
    setDescription("");
    report.reset();
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={handleClose}
      title={t("tenant.support.reportQuestion.title", "Report question issue")}
      size="lg"
      footer={
        <>
          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg border border-[var(--shell-border)] px-4 py-2 text-sm font-medium text-[var(--ink-primary)] transition-colors hover:bg-[var(--surface-subtle)]"
          >
            {t("tenant.support.reportQuestion.cancel", "Cancel")}
          </button>
          <button
            type="submit"
            form={FORM_ID}
            disabled={report.isPending || !description.trim() || description.length > maxLength}
            className="rounded-lg bg-action px-4 py-2 text-sm font-semibold text-[var(--action-foreground)] hover:bg-action-hover disabled:opacity-50"
          >
            {report.isPending
              ? t("tenant.support.reportQuestion.submitting", "Submitting...")
              : t("tenant.support.reportQuestion.submit", "Submit report")}
          </button>
        </>
      }
    >
      <form id={FORM_ID} onSubmit={handleSubmit} className="flex flex-col gap-4">
        <p className="text-sm text-[var(--ink-secondary)]">{context}</p>
        <Select
          id="report-type"
          label={text("reportType")}
          value={type}
          options={REPORT_TYPES.map((value) => ({ value, label: text(`reportType_${value}`) }))}
          onChange={(event) => setType(event.target.value as ReportType)}
        />
        <div className="flex flex-col gap-1">
          <label
            className="text-sm font-medium text-[var(--ink-primary)]"
            htmlFor="report-description"
          >
            {t("tenant.support.reportQuestion.description", "Describe the issue")}
          </label>
          <Textarea
            id="report-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder={t(
              "tenant.support.reportQuestion.placeholder",
              "Describe the issue with this question",
            )}
            rows={5}
          />
          <div className="flex justify-end">
            <span className="text-xs text-[var(--ink-muted)]">{description.length} / {maxLength}</span>
          </div>
        </div>
      </form>
    </Modal>
  );
};
