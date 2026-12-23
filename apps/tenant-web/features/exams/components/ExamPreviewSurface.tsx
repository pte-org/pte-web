"use client";

import { useMemo, useState, type ReactElement } from "react";
import type { ExamPreviewItem } from "@pte/api-client";
import { Alert, LoadingState, useLocale, useToast } from "@pte/ui";
import { errorMessage } from "@/features/examoperations/errorMessage";
import { useReportedQuestions } from "@/features/supportTickets/api";
import { ReportQuestionModal } from "@/features/supportTickets/components/ReportQuestionModal";
import { useSessionExamPreview } from "../api";
import { useExamAnswerKey } from "../api/examQuestions";
import { useExamQuestionText } from "../hooks/useExamQuestionText";
import { ExamPreviewContent } from "./ExamPreviewContent";

interface ExamPreviewSurfaceProps {
  sessionPublicId: string;
  snapshotPublicId: string | null;
  enabled: boolean;
  showReportAction?: boolean;
}

export const ExamPreviewSurface = ({
  sessionPublicId,
  snapshotPublicId,
  enabled,
  showReportAction = true,
}: ExamPreviewSurfaceProps): ReactElement => {
  const { t } = useLocale();
  const { showToast } = useToast();
  const preview = useSessionExamPreview(sessionPublicId, enabled && Boolean(snapshotPublicId));
  const text = useExamQuestionText();
  const [answersShown, setAnswersShown] = useState(false);
  const answerKey = useExamAnswerKey(sessionPublicId, answersShown && Boolean(snapshotPublicId));
  const answersByItem = useMemo(
    () => new Map(answerKey.data?.items.map((item) => [item.snapshotItemPublicId, item])),
    [answerKey.data],
  );
  const reported = useReportedQuestions(showReportAction && enabled && Boolean(snapshotPublicId));
  const reportedIds = useMemo(() => new Set(reported.data), [reported.data]);
  const [reportingItem, setReportingItem] = useState<ExamPreviewItem | null>(null);

  const handleReportSuccess = (): void => {
    setReportingItem(null);
    showToast(t("tenant.support.reportQuestion.successToast", "Support report submitted"), {
      tone: "success",
    });
  };

  const content = !snapshotPublicId ? (
    <Alert tone="info" title={t("tenant.examQuestions.title", "Exam questions")}>
      {t("tenant.examQuestions.unavailable", "Published exam questions are not available yet.")}
    </Alert>
  ) : preview.isLoading ? (
    <LoadingState rows={5} label={t("tenant.examQuestions.title", "Exam questions")} />
  ) : preview.isError ? (
    <Alert tone="error" title={t("tenant.examQuestions.error", "Unable to load exam questions.")}>
      {errorMessage(
        preview.error,
        t("tenant.examQuestions.error", "Unable to load exam questions."),
      )}
    </Alert>
  ) : !preview.data ? (
    <Alert tone="info" title={t("tenant.examQuestions.title", "Exam questions")}>
      {t("tenant.examQuestions.unavailable", "Published exam questions are not available yet.")}
    </Alert>
  ) : preview.data.items.length === 0 ? (
    <Alert tone="info" title={t("tenant.examQuestions.title", "Exam questions")}>
      {t("tenant.examQuestions.empty", "No questions are available for this exam.")}
    </Alert>
  ) : (
    <ExamPreviewContent
      preview={preview.data}
      answers={{
        shown: answersShown,
        isLoading: answerKey.isLoading,
        isError: answersShown && answerKey.isError,
        byItem: answersByItem,
        onToggle: () => setAnswersShown((shown) => !shown),
      }}
      onReport={showReportAction ? setReportingItem : undefined}
      isReported={(questionPublicId) => reportedIds.has(questionPublicId)}
    />
  );

  return (
    <>
      {content}
      {reportingItem?.sourceQuestionPublicId && (
        <ReportQuestionModal
          questionPublicId={reportingItem.sourceQuestionPublicId}
          context={text("reportContext", {
            exam: preview.data?.name ?? "",
            number: reportingItem.orderIndex + 1,
          })}
          open={true}
          onClose={() => setReportingItem(null)}
          onSuccess={handleReportSuccess}
        />
      )}
    </>
  );
};
