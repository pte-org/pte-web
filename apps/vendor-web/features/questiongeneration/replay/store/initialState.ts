import { EMPTY_SCRIPT } from "../scriptTypes";
import type { JobReplay, ReplayPace, ReplayState } from "./storeTypes";

export const EMPTY_JOB: JobReplay = {
  script: EMPTY_SCRIPT,
  items: {},
  record: null,
  connection: "connecting",
  context: null,
};

/** A page that follows nothing yet. */
export function initialReplayState(pace: ReplayPace, capacity: number): ReplayState {
  return {
    jobs: {},
    playheads: {},
    pace,
    focus: null,
    followed: [],
    slots: { capacity: Math.max(1, capacity), active: [], played: [] },
  };
}
