"use client";

import { useEffect, type ReactElement, type ReactNode } from "react";
import type { QuestionGenerationItemResponse } from "@pte/api-client";
import { cn } from "@pte/ui";
import { STAGE_LABELS, questionDetailHref, type LiveText } from "../liveConstants";
import { ITEM_CHIP_TONES } from "../liveTones";
import { useFrameContext } from "../hooks/useFrameContext";
import { useReplayActions } from "../hooks/useReplayActions";
import { useReplayFrame } from "../hooks/useReplayStore";
import { useServerStepGate } from "../hooks/useServerStepGate";
import { useTypingSpeed } from "../hooks/useTypingSpeed";
import { gateRankOf } from "../replay";
import { TYPING_SPEEDS, type TypingSpeed } from "../typingConstants";
import { ReplayAssembly } from "./_ReplayAssembly";
import { GenerationGuide } from "./_GenerationGuide";
import { ReplayControls } from "./_ReplayControls";
import { StepGateBar } from "./_StepGateBar";

interface ReplayItemPanelProps {
  jobId: string;
  /** The job's record of the item: its outcome and, once saved, the question. */
  record: QuestionGenerationItemResponse;
  locale: "vi" | "en";
  text: LiveText;
  needsAudio: boolean;
  needsImage: boolean;
  /** The job's task type, which names the form and the exam screen. */
  taskType: string;
  /** Show the stage chip above the steps (a job of one question has no list row to carry it). */
  stageChip: boolean;
  /** Told whether the replay is over. */
  onReplayDone?: (done: boolean) => void;
  /** Buttons of the page beside the replay controls. */
  pageActions?: ReactNode;
}

/**
 * One question replayed from its script. Its playhead and the clock that moves it live in the page's replay store;
 * everything on this panel, the step bar, the chip, the text, the pieces and the end, is read from the frame the store
 * gives, so opening another question or coming back changes nothing in the replay.
 */
export const ReplayItemPanel = ({
  jobId,
  record,
  locale,
  text,
  needsAudio,
  needsImage,
  taskType,
  stageChip,
  onReplayDone,
  pageActions,
}: ReplayItemPanelProps): ReactElement | null => {
  const speed = useTypingSpeed();
  const { context, questionType } = useFrameContext(taskType, needsAudio, needsImage);
  const frame = useReplayFrame(jobId, record.index);
  const actions = useReplayActions();
  const gate = useServerStepGate(jobId);
  const done = frame?.done ?? false;
  useEffect(() => onReplayDone?.(done), [done, onReplayDone]);
  if (!frame) return null;
  const { stage } = frame.chip;
  const setSpeed = (next: TypingSpeed): void => {
    speed.setSpeed(next);
    actions.setCharsPerSecond(TYPING_SPEEDS[next]);
  };
  // A stopped question waits for its turn again, whatever step it was stopped in.
  const shownStage = frame.halted ? "QUEUED" : stage;
  const stageText = STAGE_LABELS[locale][shownStage as keyof typeof STAGE_LABELS.en] ?? shownStage;
  const savedHref =
    frame.outcome === "SAVED" && record.questionPublicId ? questionDetailHref(record.questionPublicId) : null;
  const heldRank = frame.held ? gateRankOf(frame.step) : null;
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
      <StepGateBar
        enabled={gate.enabled}
        onToggle={gate.toggle}
        heldRank={heldRank}
        mediaShown={context.needsMedia}
        onContinue={() => gate.release(record.index, heldRank)}
        locale={locale}
        text={text}
        extra={
          <div className="flex items-center gap-2">
            <ReplayControls
              speed={speed.speed}
              onSpeed={setSpeed}
              locale={locale}
            />
            <GenerationGuide locale={locale} />
            {pageActions}
          </div>
        }
      />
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
