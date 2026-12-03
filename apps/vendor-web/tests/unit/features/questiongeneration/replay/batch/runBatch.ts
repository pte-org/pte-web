import {
  applyEvent,
  applyRecord,
  follow,
  frameOfQuestion,
  initialReplayState,
  jobOf,
  release,
  setConnection,
  setContext,
  setFocus,
  setPace,
  tick,
  type ReplayState,
} from "../../../../../../features/questiongeneration/replay/store";
import { CONTEXT } from "../playHelpers";
import { questionsOf, tickViolations, type Memory } from "./batchInvariants";
import { recordOf, type ServerJob } from "./serverJobs";

export const BATCH_TICK_MS = 50;

/** What the person does on the batch page, at a moment of the run. */
export type UserAction =
  | { atMs: number; kind: "open"; jobId: string; index: number }
  | { atMs: number; kind: "pauseEachStep"; on: boolean }
  | { atMs: number; kind: "continue" }
  | { atMs: number; kind: "speed"; charsPerSecond: number }
  | { atMs: number; kind: "drop"; jobId: string };

export interface BatchScenario {
  name: string;
  /** Lanes: the jobs one batch runs at once. */
  capacity: number;
  jobs: ServerJob[];
  actions?: UserAction[];
  pauseEachStep?: boolean;
  durationMs: number;
  /**
   * A question waiting for Continue is let go after this long, as if the person opened it and pressed Continue; left
   * out, only the "continue" actions let a question go.
   */
  continueHeldAfterMs?: number;
  /** Called after every tick, for what one scenario checks on top of the invariants. */
  observe?: (state: ReplayState, atMs: number) => void;
}

export interface BatchRun {
  violations: string[];
  state: ReplayState;
  /** The most lanes in use at once. */
  mostLanes: number;
}

const pressContinue = (state: ReplayState): ReplayState =>
  state.focus ? release(state, state.focus.jobId, state.focus.index) : state;

/** Applies one action; opening a question must not move any replay and must show what already arrived at once. */
function act(state: ReplayState, action: UserAction, violations: string[]): ReplayState {
  switch (action.kind) {
    case "open": {
      const next = setFocus(state, { jobId: action.jobId, index: action.index });
      if (next.playheads !== state.playheads) violations.push(`B1 opening ${action.jobId}:${action.index} moved a playhead`);
      const arrived = jobOf(state, action.jobId).script.items[action.index] !== undefined;
      if (arrived && frameOfQuestion(next, action.jobId, action.index) === null) {
        violations.push(`B7 ${action.jobId}:${action.index} opened empty though its stream had arrived`);
      }
      return next;
    }
    case "pauseEachStep":
      return setPace(state, { pauseEachStep: action.on });
    case "continue":
      return pressContinue(state);
    case "speed":
      return setPace(state, { charsPerSecond: action.charsPerSecond });
    case "drop":
      return setConnection(state, action.jobId, "reconnecting");
  }
}

/** Lets go every question that has waited for Continue long enough. */
function continueHeld(state: ReplayState, waited: Map<string, number>, afterMs: number | undefined): ReplayState {
  let current = state;
  for (const { jobId, index, frame } of questionsOf(state)) {
    const key = `${jobId}:${index}`;
    const held = frame.held ? (waited.get(key) ?? 0) + BATCH_TICK_MS : 0;
    waited.set(key, held);
    if (afterMs !== undefined && held >= afterMs) {
      current = release(current, jobId, index);
      waited.set(key, 0);
    }
  }
  return current;
}

/**
 * Plays a whole batch page in virtual time: the server's streams and records of every job, what the person does, and
 * the one clock of the page, checking every batch invariant on every tick.
 */
export function runBatch(scenario: BatchScenario): BatchRun {
  let state = initialReplayState({ charsPerSecond: 30, pauseEachStep: scenario.pauseEachStep === true }, scenario.capacity);
  for (const job of scenario.jobs) state = setContext(state, job.jobId, CONTEXT);
  state = follow(state, scenario.jobs.map((job) => job.jobId));
  const delivered = new Map<string, { events: number; records: number }>();
  const actions = [...(scenario.actions ?? [])].sort((left, right) => left.atMs - right.atMs);
  let nextAction = 0;
  const violations: string[] = [];
  const memory: Memory = new Map();
  const waited = new Map<string, number>();
  let mostLanes = 0;
  // Compared with the state checked on the tick before, so what events and records change between ticks is checked too.
  let checked: ReplayState | null = null;

  for (let now = 0; now <= scenario.durationMs; now += BATCH_TICK_MS) {
    for (const job of scenario.jobs) {
      const sent = delivered.get(job.jobId) ?? { events: 0, records: 0 };
      while (sent.events < job.events.length && (job.events[sent.events]?.atMs ?? Infinity) <= now) {
        const event = job.events[sent.events]?.event;
        if (event) state = applyEvent(state, job.jobId, event);
        sent.events++;
      }
      while (sent.records < job.records.length && (job.records[sent.records]?.atMs ?? Infinity) <= now) {
        const timed = job.records[sent.records];
        if (timed) state = applyRecord(state, job.jobId, recordOf(job.jobId, timed));
        sent.records++;
      }
      delivered.set(job.jobId, sent);
    }
    while (nextAction < actions.length && (actions[nextAction]?.atMs ?? Infinity) <= now) {
      const action = actions[nextAction];
      if (action) state = act(state, action, violations);
      nextAction++;
    }
    state = continueHeld(state, waited, scenario.continueHeldAfterMs);
    state = tick(state, BATCH_TICK_MS);
    violations.push(...tickViolations(state, checked, memory).map((problem) => `${scenario.name}@${now}ms ${problem}`));
    checked = state;
    mostLanes = Math.max(mostLanes, state.slots.active.length);
    scenario.observe?.(state, now);
  }
  return { violations, state, mostLanes };
}

/** The questions whose replay has not reached its outcome. */
export const unplayedQuestions = (state: ReplayState): string[] =>
  questionsOf(state).filter(({ frame }) => !frame.done).map(({ jobId, index }) => `${jobId}:${index}`);
