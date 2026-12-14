import type { QuestionGenerationJobResponse, QuestionGenerationLiveEvent } from "@pte/api-client";
import { isWaiting } from "../../liveConstants";
import { applyLiveEvent } from "../../utils/liveItems";
import { extendScript } from "../buildScript";
import type { FrameContext } from "../frameTypes";
import { outcomeOfStage, reasonFor, settleOutcome } from "../outcome";
import { haltRun } from "../resumedRun";
import type { Script } from "../scriptTypes";
import { isRunning, jobOf } from "./jobAccess";
import { refreshSlots } from "./slots";
import type { JobReplay, LiveConnection, ReplayState } from "./storeTypes";

/** Stores the job and hands the lanes out again: a job that starts running, or whose stream arrives, may take one. */
function withJob(state: ReplayState, jobId: string, job: JobReplay): ReplayState {
  return refreshSlots({ ...state, jobs: { ...state.jobs, [jobId]: job } });
}

/**
 * Adds what the job record says to the script: how each question ended (once the stream has delivered everything
 * before it, see `reasonFor`), and, for a job handed back to waiting after its stream ended (its batch was paused),
 * that every question it had begun stands still until it runs again.
 */
function settle(job: JobReplay): JobReplay {
  const { record } = job;
  if (record === null) return job;
  const reason = reasonFor({
    streamEnded: job.script.streamEnded,
    closed: job.connection === "closed",
    jobTerminal: !isRunning(record),
  });
  let script: Script = job.script;
  for (const item of record.items) {
    const outcome = outcomeOfStage(item.stage);
    if (outcome && !script.items[item.index]?.ended) script = settleOutcome(script, item.index, outcome, reason);
  }
  // A job held at a step (step by step) also waits, but it was not paused: it goes on at Continue.
  if (isWaiting(record) && !record.heldStage && script.streamEnded) script = haltRun(script, true);
  script = markHeld(script, heldIndexOf(record.heldStage));
  return script === job.script ? job : { ...job, script };
}

/** The question the server waits at, from "index:STAGE"; null when it waits at none. */
export const heldIndexOf = (heldStage: string | null | undefined): number | null => {
  const index = Number.parseInt(heldStage?.split(":")[0] ?? "", 10);
  return Number.isNaN(index) ? null : index;
};

function markHeld(script: Script, heldIndex: number | null): Script {
  let items = script.items;
  for (const item of Object.values(script.items)) {
    const held = item.index === heldIndex;
    if (Boolean(item.heldOnServer) === held) continue;
    items = { ...items, [item.index]: { ...item, heldOnServer: held } };
  }
  return items === script.items ? script : { ...script, items };
}

/** One event of the job's stream. A snapshot means the connection is open. */
export function applyEvent(state: ReplayState, jobId: string, event: QuestionGenerationLiveEvent): ReplayState {
  const job = jobOf(state, jobId);
  const saveQuestions = job.record?.saveQuestions !== false;
  return withJob(state, jobId, settle({
    ...job,
    items: applyLiveEvent(job.items, event),
    script: extendScript(job.script, event, { saveQuestions }),
    connection: event.type === "snapshot" ? "open" : job.connection,
  }));
}

/** The job record was loaded again. */
export function applyRecord(state: ReplayState, jobId: string, record: QuestionGenerationJobResponse): ReplayState {
  const job = jobOf(state, jobId);
  if (job.record === record) return state;
  return withJob(state, jobId, settle({ ...job, record }));
}

export function setConnection(state: ReplayState, jobId: string, connection: LiveConnection): ReplayState {
  const job = jobOf(state, jobId);
  if (job.connection === connection) return state;
  return withJob(state, jobId, settle({ ...job, connection }));
}

export function setContext(state: ReplayState, jobId: string, context: FrameContext): ReplayState {
  const job = jobOf(state, jobId);
  return job.context === context ? state : withJob(state, jobId, { ...job, context });
}
