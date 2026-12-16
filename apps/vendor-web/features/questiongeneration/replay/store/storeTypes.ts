import type { QuestionGenerationJobResponse } from "@pte/api-client";
import type { LiveItems } from "../../utils/liveItems";
import type { FrameContext, Playhead } from "../frameTypes";
import type { Script } from "../scriptTypes";

export type LiveConnection = "connecting" | "open" | "reconnecting" | "closed";

/** What the page has received of one job: its stream (script and items), its record and how it is connected. */
export interface JobReplay {
  script: Script;
  items: LiveItems;
  /** The job record last loaded; null until the first load. */
  record: QuestionGenerationJobResponse | null;
  connection: LiveConnection;
  /** What the replay needs to know about the job's task type; null until it is known, and nothing plays before. */
  context: FrameContext | null;
}

/** The replay choices of the page; every question plays with them. */
export interface ReplayPace {
  charsPerSecond: number;
  pauseEachStep: boolean;
  /** Nothing plays: the batch was paused, so the round the server stopped must not go on on screen. */
  frozen?: boolean;
}

/**
 * Where a question's replay stood, kept across a reload of the page: the step by its key and rank (a script read
 * again after a reload may hold its steps at other indexes) and how much of its text was typed.
 */
export interface ReplayMark {
  key: string;
  rank: number;
  charMilli: number;
}

export interface FocusedQuestion {
  jobId: string;
  index: number;
}

/**
 * The lanes the page replays at once: as many as one batch runs at once. A job takes a lane once it has run, keeps it
 * until its replay is over, and the next job in run order then takes it.
 */
export interface ReplaySlots {
  capacity: number;
  active: readonly string[];
  /** Jobs whose replay has played to its end; they never take a lane again. */
  played: readonly string[];
}

/**
 * Everything about replaying the page, in one place: it is only changed by the pure functions of `store/`, and the
 * screen only reads it. Opening, closing or switching panels changes nothing here except `focus`.
 */
export interface ReplayState {
  jobs: Readonly<Record<string, JobReplay>>;
  /** By `playheadKey(jobId, index)`; a question without one stands at its start. */
  playheads: Readonly<Record<string, Playhead>>;
  pace: ReplayPace;
  /** The question on screen. It plays even when its job holds no lane; it does not change how anything plays. */
  focus: FocusedQuestion | null;
  /** The jobs the page replays, in run order. */
  followed: readonly string[];
  slots: ReplaySlots;
  /** By `playheadKey`: where questions stood before a reload, placed once their script is read again. */
  marks?: Readonly<Record<string, ReplayMark>>;
}
