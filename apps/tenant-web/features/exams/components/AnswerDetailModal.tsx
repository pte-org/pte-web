"use client";

import type { ReactElement } from "react";
import { Alert, Badge, ErrorState, LoadingState, Modal, cn, useLocale } from "@pte/ui";
import type { AnswerOptionView } from "@pte/api-client";
import { AiScoreDetail } from "@/features/aiScore";
import { AiTraitExplanation } from "@/features/examiner/components/AiTraitExplanation";
import { ANSWER_DETAIL_TEXT, ANSWER_STATUS_LABELS, ANSWER_STATUS_VARIANT } from "../constants";
import { useAnswer } from "../api";
import { ReorderReview, TypeInReview, WordIndicesReview } from "./AnswerPayloadSections";
import { taskTypeLabel } from "@/features/hostTemplates/utils/taskTypeLabel";

/** The task types answered by recording; a skipped one says no recording was made. */
const SPEAKING_TASK_TYPES: ReadonlySet<string> = new Set([
  "PERSONAL_INTRODUCTION", "READ_ALOUD", "REPEAT_SENTENCE", "DESCRIBE_IMAGE", "RE_TELL_LECTURE",
  "ANSWER_SHORT_QUESTION", "RESPOND_TO_A_SITUATION", "SUMMARIZE_GROUP_DISCUSSION",
]);

interface AnswerDetailModalProps {
  answerPublicId: string | null;
  onClose: () => void;
}

const T = ANSWER_DETAIL_TEXT;

function OptionRow({
  option,
  selectedLabel,
  correctLabel,
}: {
  option: AnswerOptionView;
  selectedLabel: string;
  correctLabel: string;
}): ReactElement {
  return (
    <li
      className={cn(
        "flex items-center justify-between rounded-md border px-3 py-2 text-sm",
        option.selectedByStudent
          ? "border-[var(--brand-soft)] bg-[var(--brand-tint)]"
          : "border-[var(--shell-border)] bg-[var(--surface-card)]",
      )}
    >
      <span className="text-[var(--ink-primary)]">{option.text}</span>
      <span className="flex gap-1.5">
        {option.selectedByStudent && <Badge variant="info">{selectedLabel}</Badge>}
        {option.correct && <Badge variant="success">{correctLabel}</Badge>}
      </span>
    </li>
  );
}

export const AnswerDetailModal = ({
  answerPublicId,
  onClose,
}: AnswerDetailModalProps): ReactElement => {
  const { t } = useLocale();
  const { data: answer, isError } = useAnswer(answerPublicId);
  const statusLabel = (status: string): string => {
    const keyByStatus: Record<string, string> = {
      PENDING: "tenant.answers.pending",
      AI_SCORING: "tenant.answers.aiScoring",
      SCORING_FAILED: "tenant.answers.scoringFailed",
      SCORED: "tenant.answers.scored",
      UNSCORED: "tenant.answers.unscored",
    };
    return t(
      keyByStatus[status] ?? "tenant.answerDetail.status",
      ANSWER_STATUS_LABELS[status] ?? status,
    );
  };
  // Backend keeps an unscored task (Personal Introduction) PENDING; nothing is awaited for it.
  const displayStatus =
    answer?.unscored && answer.status === "PENDING" ? "UNSCORED" : answer?.status;
  const text = {
    title: t("tenant.answerDetail.title", T.TITLE),
    taskType: t("tenant.answerDetail.taskType", T.TASK_TYPE_LABEL),
    status: t("tenant.answerDetail.status", T.STATUS_LABEL),
    score: t("tenant.answerDetail.score", T.SCORE_LABEL),
    notScored: t("tenant.answerDetail.notScored", T.NOT_SCORED),
    options: t("tenant.answerDetail.options", T.OPTIONS_TITLE),
    selected: t("tenant.answerDetail.selected", T.SELECTED_BADGE),
    correct: t("tenant.answerDetail.correct", T.CORRECT_BADGE),
    incorrect: t("tenant.answerDetail.incorrect", T.INCORRECT_BADGE),
    linkedToPrevious: t("tenant.answerDetail.linkedToPrevious", T.LINKED_TO_PREVIOUS),
    notLinkedToPrevious: t("tenant.answerDetail.notLinkedToPrevious", T.NOT_LINKED_TO_PREVIOUS),
    pairsSummary: t("tenant.answerDetail.pairsSummary", T.PAIRS_SUMMARY),
    studentOrder: t("tenant.answerDetail.studentOrder", T.STUDENT_ORDER_TITLE),
    correctOrder: t("tenant.answerDetail.correctOrder", T.CORRECT_ORDER_TITLE),
    studentAnswer: t("tenant.answerDetail.studentAnswer", T.STUDENT_ANSWER),
    correctAnswer: t("tenant.answerDetail.correctAnswer", T.CORRECT_ANSWER),
    blank: t("tenant.answerDetail.blank", T.BLANK_LABEL),
    leftEmpty: t("tenant.answerDetail.leftEmpty", T.LEFT_EMPTY),
    wordIndices: t("tenant.answerDetail.wordIndices", T.WORD_INDICES_TITLE),
    audioUnavailable: t("tenant.answerDetail.audioUnavailable", T.AUDIO_UNAVAILABLE),
    noRecording: t("tenant.answerDetail.noRecording", T.NO_RECORDING),
    noAnswer: t("tenant.answerDetail.noAnswer", T.NO_ANSWER),
    unrecognized: t("tenant.answerDetail.unrecognized", T.UNRECOGNIZED_NOTICE),
    loadError: t("tenant.answerDetail.loadError", T.LOAD_ERROR),
  };

  return (
    <Modal open={answerPublicId !== null} onClose={onClose} title={text.title} size="full">
      {/* A failed request leaves no answer; without this branch the dialog would show the skeleton forever. */}
      {isError ? (
        <ErrorState title={text.loadError} />
      ) : !answer ? (
        <LoadingState rows={4} />
      ) : (
        <div className="flex flex-col gap-5">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <dt className="text-[var(--ink-secondary)]">{text.taskType}</dt>
              <dd className="font-medium text-[var(--ink-primary)]">{taskTypeLabel(answer.taskType)}</dd>
            </div>
            <div>
              <dt className="text-[var(--ink-secondary)]">{text.status}</dt>
              <dd>
                <Badge variant={ANSWER_STATUS_VARIANT[displayStatus ?? answer.status]}>
                  {statusLabel(displayStatus ?? answer.status)}
                </Badge>
              </dd>
            </div>
            {answer.ai === null && (
              <div>
                <dt className="text-[var(--ink-secondary)]">{text.score}</dt>
                <dd className="font-medium text-[var(--ink-primary)]">
                  {answer.rawScore === null ? text.notScored : answer.rawScore}
                </dd>
              </div>
            )}
          </dl>

          <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-subtle)] p-4">
            {answer.payload.kind === "AUDIO" &&
              (answer.payload.mediaUrl ? (
                <audio controls src={answer.payload.mediaUrl} className="w-full" />
              ) : (
                <Alert tone="warning">{text.audioUnavailable}</Alert>
              ))}

            {answer.payload.kind === "SELECTION" &&
              answer.payload.options &&
              answer.payload.submittedOrder && (
                <ReorderReview
                  options={answer.payload.options}
                  submittedOrder={answer.payload.submittedOrder}
                  labels={text}
                />
              )}

            {answer.payload.kind === "POSITIONAL_SELECTION" && answer.payload.gapValues && (
              <TypeInReview
                gapValues={answer.payload.gapValues}
                correctGapValues={answer.payload.correctGapValues ?? null}
                labels={text}
              />
            )}

            {answer.payload.kind === "WORD_INDICES" && answer.payload.wordIndices && (
              <WordIndicesReview wordIndices={answer.payload.wordIndices} labels={text} />
            )}

            {answer.payload.kind === "SELECTION" &&
              answer.payload.options &&
              !answer.payload.submittedOrder && (
              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">
                  {text.options}
                </p>
                <ul className="flex flex-col gap-2">
                  {answer.payload.options.map((option) => (
                    <OptionRow
                      key={option.orderIndex ?? option.text}
                      option={option}
                      selectedLabel={text.selected}
                      correctLabel={text.correct}
                    />
                  ))}
                </ul>
              </div>
            )}

            {answer.payload.kind === "TEXT" && (
              <p className="whitespace-pre-wrap text-sm text-[var(--ink-primary)]">
                {answer.payload.text}
              </p>
            )}

            {/* A skipped question is no error: a plain note, then a choice question's options, none picked. */}
            {answer.payload.kind === "EMPTY" && (
              <div className="flex flex-col gap-3">
                <p className="text-sm text-[var(--ink-secondary)]">
                  {SPEAKING_TASK_TYPES.has(answer.taskType) ? text.noRecording : text.noAnswer}
                </p>
                {answer.payload.options && (
                  <ul className="flex flex-col gap-2">
                    {answer.payload.options.map((option) => (
                      <OptionRow
                        key={option.orderIndex ?? option.text}
                        option={option}
                        selectedLabel={text.selected}
                        correctLabel={text.correct}
                      />
                    ))}
                  </ul>
                )}
              </div>
            )}

            {answer.payload.kind === "UNRECOGNIZED" && (
              <div className="flex flex-col gap-2">
                <Alert tone="warning">{text.unrecognized}</Alert>
                <p className="whitespace-pre-wrap text-sm text-[var(--ink-primary)]">
                  {answer.payload.text}
                </p>
              </div>
            )}
          </div>

          {answer.ai && <AiScoreDetail ai={answer.ai} />}
          <AiTraitExplanation rubric={answer.rubric} ai={answer.ai} traitScores={answer.aiTraitScores} />
        </div>
      )}
    </Modal>
  );
};
