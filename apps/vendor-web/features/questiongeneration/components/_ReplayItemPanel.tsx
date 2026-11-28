"use client";

import { useEffect, useMemo, type ReactElement } from "react";
import type { QuestionGenerationItemResponse } from "@pte/api-client";
import { cn } from "@pte/ui";
import { useQuestionTypes } from "@/features/questiontemplate/api";
import { STAGE_LABELS, questionDetailHref, type LiveText } from "../liveConstants";
import { ITEM_CHIP_TONES } from "../liveTones";
import { useLiveFrame } from "../hooks/useLiveFrame";
import type { FrameChip, FrameContext, ItemScript } from "../replay";
import { ReplayAssembly } from "./_ReplayAssembly";

interface ReplayItemPanelProps {
  /** The job's record of the item: its outcome and, once saved, the question. */
  record: QuestionGenerationItemResponse;
  /** The steps of the question from the stream; undefined until it sent anything about it. */
  item: ItemScript | undefined;
  locale: "vi" | "en";
  text: LiveText;
  needsAudio: boolean;
  needsImage: boolean;
  /** The job's task type, which names the form and the exam screen. */
  taskType: string;
  /** Show the stage chip above the steps (a job of one question has no list row to carry it). */
  stageChip: boolean;
  /** Told the chip of the question as the replay shows it, for the list row of an open question. */
  onChip?: (chip: FrameChip) => void;
}

/**
 * One question as far as its stream has come. Everything on this panel, the step bar, the chip, the text, the pieces
 * and the end, is read from the one frame `useLiveFrame` returns.
 */
export const ReplayItemPanel = ({
  record,
  item,
  locale,
  text,
  needsAudio,
  needsImage,
  taskType,
  stageChip,
  onChip,
}: ReplayItemPanelProps): ReactElement => {
  const { data: questionTypes = [] } = useQuestionTypes(false);
  const questionType = questionTypes.find((type) => type.code === taskType || type.taskTypeKey === taskType);
  const context = useMemo<FrameContext>(
    () => ({
      needs: {
        prompt: questionType?.requiresPromptText ?? true,
        options: questionType?.requiresOptions ?? false,
        audio: needsAudio,
        image: needsImage,
        reference: (questionType?.requiresReferenceAnswer ?? false) || (questionType?.requiresCorrectAnswer ?? false),
      },
      needsMedia: needsAudio || needsImage,
    }),
    [questionType, needsAudio, needsImage],
  );
  const frame = useLiveFrame(item, context);
  const { rank, stage } = frame.chip;
  useEffect(() => onChip?.({ rank, stage }), [rank, stage, onChip]);
  // A stopped question waits for its turn again, whatever step it was stopped in.
  const shownStage = frame.halted ? "QUEUED" : stage;
  const stageText = STAGE_LABELS[locale][shownStage as keyof typeof STAGE_LABELS.en] ?? shownStage;
  const savedHref =
    frame.outcome === "SAVED" && record.questionPublicId ? questionDetailHref(record.questionPublicId) : null;
  return (
    <>
      {stageChip && (
        <div className="mb-3 flex justify-end">
          <span
            className={cn(
              "rounded-md px-2 py-0.5 text-xs font-medium",
              ITEM_CHIP_TONES[shownStage] ?? ITEM_CHIP_TONES.QUEUED,
            )}
          >
            {stageText}
          </span>
        </div>
      )}
      <ReplayAssembly
        key={record.index}
        frame={frame}
        taskType={taskType}
        taskTypeName={questionType?.displayName ?? taskType}
        section={questionType?.section ?? ""}
        needsImage={needsImage}
        locale={locale}
        stageLabel={stageText}
        saved={savedHref ? { href: savedHref, label: text.openQuestion } : null}
      />
    </>
  );
};
