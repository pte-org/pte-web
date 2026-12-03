import type { QuestionGenerationJobResponse, QuestionGenerationLiveEvent } from "@pte/api-client";
import {
  applyEvent,
  applyRecord,
  follow,
  initialReplayState,
  setContext,
  type ReplayState,
} from "../../../../../../features/questiongeneration/replay/store";
import { begin, check, draft, end, stage, token, verdict } from "../helpers";
import { CONTEXT } from "../playHelpers";

/** The events of one question that is written, checked and reviewed, moved to question `index`. */
export function questionEvents(index: number, text = "x".repeat(60)): QuestionGenerationLiveEvent[] {
  return [
    check("PROMPT"),
    begin("GENERATOR"),
    token("GENERATOR", text),
    check("WRITE"),
    draft(1),
    check("JSON"),
    check("RULES"),
    begin("REVIEWER"),
    token("REVIEWER", "fine"),
    verdict(true),
  ].map((event) => ({ ...event, index }) as QuestionGenerationLiveEvent);
}

/** A job record with only what the store reads: its status and the stage of each question. */
export function record(
  jobId: string,
  status: QuestionGenerationJobResponse["status"],
  stages: readonly string[],
): QuestionGenerationJobResponse {
  // The store reads publicId, status, saveQuestions and items[].index/stage; the other fields do not matter here.
  return {
    publicId: jobId,
    status,
    saveQuestions: true,
    items: stages.map((itemStage, index) => ({ index, stage: itemStage })),
  } as unknown as QuestionGenerationJobResponse;
}

export const feed = (state: ReplayState, jobId: string, events: readonly QuestionGenerationLiveEvent[]): ReplayState =>
  events.reduce((current, event) => applyEvent(current, jobId, event), state);

export const PACE = { charsPerSecond: 30, pauseEachStep: false };

/** A page following `jobIds` with `capacity` lanes, each job running with one question whose text has arrived. */
export function runningPage(jobIds: readonly string[], capacity: number, pauseEachStep = false): ReplayState {
  let state = initialReplayState({ ...PACE, pauseEachStep }, capacity);
  for (const jobId of jobIds) {
    state = setContext(state, jobId, CONTEXT);
    state = applyRecord(state, jobId, record(jobId, "RUNNING", ["GENERATING"]));
    state = feed(state, jobId, questionEvents(0));
  }
  return follow(state, jobIds);
}

/** Ends the job on the server: the question is saved and the stream says it has nothing more. */
export function finishOnServer(state: ReplayState, jobId: string): ReplayState {
  const saved = feed(state, jobId, [{ ...stage("SAVED"), index: 0 } as QuestionGenerationLiveEvent, end]);
  return applyRecord(saved, jobId, record(jobId, "COMPLETED", ["SAVED"]));
}
