import { PAUSE_EACH_STEP_STORAGE_KEY } from "../typingConstants";

const STORED_ON = "true";

/** Whether the person asked the replay to pause after each step, kept in this browser; off until they turn it on. */
export const readPauseEachStep = (): boolean => {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(PAUSE_EACH_STEP_STORAGE_KEY) === STORED_ON;
  } catch {
    // Storage blocked (private mode, policy): the choice simply is not remembered.
    return false;
  }
};

export const storePauseEachStep = (on: boolean): void => {
  try {
    window.localStorage.setItem(PAUSE_EACH_STEP_STORAGE_KEY, String(on));
  } catch {
    // Not remembered when storage is blocked; the choice still applies on this page.
  }
};
