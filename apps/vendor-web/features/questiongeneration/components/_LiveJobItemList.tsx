"use client";

import { useEffect, useState, type ReactElement, type ReactNode } from "react";
import type { QuestionGenerationJobResponse } from "@pte/api-client";
import { STAGE_LABELS, type LiveText } from "../liveConstants";
import { useReplayActions } from "../hooks/useReplayActions";
import { useReplaySelector } from "../hooks/useReplayStore";
import { openIndexOf, stageOfQuestion } from "../replay/store";
import { ITEM_CHIP_TONES } from "../liveTones";
import { followedIndex, type LiveItems } from "../utils/liveItems";
import { itemStatus } from "../utils/stepPacing";
import { ReplayItemPanel } from "./_ReplayItemPanel";
import { PlanTaskRow } from "./_PlanTaskRow";

interface LiveJobItemListProps {
  job: QuestionGenerationJobResponse;
  items: LiveItems;
  lang: "vi" | "en";
  text: LiveText;
  needsAudio: boolean;
  needsImage: boolean;
  /** Told whether the replay of the question shown open is over. */
  onReplayDone?: (done: boolean) => void;
  jobId: string;
  /** Buttons of the page beside the replay controls. */
  pageActions?: ReactNode;
}

const sameStages = (left: (string | null)[], right: (string | null)[]): boolean =>
  left.length === right.length && left.every((stage, at) => stage === right[at]);

/**
 * The questions of a job, each opening onto the steps its agents take. The one open by default is the first whose
 * replay is still playing; every row shows where its replay is, since every question plays whether it is open or not.
 */
export const LiveJobItemList = ({
  job,
  items,
  lang,
  text,
  needsAudio,
  needsImage,
  onReplayDone,
  jobId,
  pageActions,
}: LiveJobItemListProps): ReactElement => {
  const [picked, setPicked] = useState<number | null>(null);
  const actions = useReplayActions();
  const records = job.items;
  const indexes = records.map((record) => record.index);
  const replayed = useReplaySelector(`stages:${jobId}:${indexes.join(",")}`,
    (state) => indexes.map((index) => stageOfQuestion(state, jobId, index)), sameStages);
  const opening = useReplaySelector(`open:${jobId}`, (state) => openIndexOf(state, jobId));
  // A question nothing has arrived of yet reads as the server says (waiting, or how it ended without being written).
  const serverStage = (index: number): string =>
    records.find((record) => record.index === index)?.stage ?? items[index]?.stage ?? "QUEUED";
  const stageOf = (index: number): string => replayed[indexes.indexOf(index)] ?? serverStage(index);
  const current =
    picked ?? opening ?? followedIndex(records.map((record) => ({ index: record.index, stage: serverStage(record.index) })));
  useEffect(() => actions.focus({ jobId, index: current }), [actions, jobId, current]);
  const stageLabel = (stage: string): string =>
    STAGE_LABELS[lang][stage as keyof typeof STAGE_LABELS.en] ?? stage;
  const panel = (record: (typeof records)[number], stageChip = false): ReactElement => (
    <ReplayItemPanel
      jobId={jobId}
      record={record}
      locale={lang}
      text={text}
      needsAudio={needsAudio}
      needsImage={needsImage}
      taskType={job.taskType}
      stageChip={stageChip}
      onReplayDone={record.index === current ? onReplayDone : undefined}
      pageActions={pageActions}
    />
  );

  if (records.length === 1 && records[0]) {
    // One question (always so from the question form): its steps directly, no list of questions to pick from.
    return (
      <div className="rounded-xl border border-[var(--border-subtle)] p-4">{panel(records[0], true)}</div>
    );
  }
  return (
    <ol
      className="space-y-1 rounded-xl border border-[var(--border-subtle)] p-2"
      aria-label={text.items}
    >
      {records.map((record) => {
        const stage = stageOf(record.index);
        return (
          <PlanTaskRow
            key={record.index}
            label={`${text.item} ${record.index + 1}`}
            status={itemStatus(stage)}
            stageLabel={stageLabel(stage)}
            stageTone={ITEM_CHIP_TONES[stage] ?? ITEM_CHIP_TONES.QUEUED}
            expanded={record.index === current}
            onSelect={() => setPicked(record.index)}
          >
            {panel(record)}
          </PlanTaskRow>
        );
      })}
    </ol>
  );
};
