import type { QuestionGenerationLiveEvent } from "@pte/api-client";
import { isWaiting } from "../../liveConstants";
import { applyEvent, isRunning, jobOf, setConnection, type ReplayState } from "../store";
import type { ReplayStore } from "./replayStore";

/** Opens the stream of one job; resolves when it closes. */
export type FollowJob = (
  jobId: string,
  onEvent: (event: QuestionGenerationLiveEvent) => void,
  signal: AbortSignal,
) => Promise<unknown>;

export interface StreamTimers {
  set: (callback: () => void, ms: number) => unknown;
  clear: (handle: unknown) => void;
}

interface Connection {
  /** What the connection was opened for: following a running job, or reading a finished one once; and waiting or not. */
  key: string;
  abort: AbortController;
  timer: unknown;
}

/**
 * How a job's stream should be open now, or null for none. A running job is followed (and opened again when it
 * drops); a finished one is read once, since the stream still holds its last snapshot. A job handed back to waiting
 * and running again gets a fresh connection, since its stream ended long ago.
 */
function wantedKey(state: ReplayState, jobId: string): string | null {
  const { record } = jobOf(state, jobId);
  if (record === null) return null;
  return `${isRunning(record) ? "follow" : "once"}:${String(isWaiting(record))}`;
}

const wantedJobs = (state: ReplayState): string[] => {
  const focused = state.focus?.jobId;
  return focused && !state.followed.includes(focused) ? [...state.followed, focused] : [...state.followed];
};

/**
 * Keeps one stream open per job the page follows, never two, and closes the others: the connections follow the store
 * instead of the panels on screen. Returns the function that closes every connection (the page is left).
 */
export function startStreamManager(
  store: ReplayStore,
  follow: FollowJob,
  reconnectDelayMs: number,
  timers: StreamTimers = { set: (callback, ms) => setTimeout(callback, ms), clear: (handle) => clearTimeout(handle as number) },
): () => void {
  const connections = new Map<string, Connection>();

  const close = (jobId: string): void => {
    const connection = connections.get(jobId);
    if (!connection) return;
    connection.abort.abort();
    if (connection.timer !== null) timers.clear(connection.timer);
    connections.delete(jobId);
  };

  const open = (jobId: string, key: string): void => {
    const connection: Connection = { key, abort: new AbortController(), timer: null };
    connections.set(jobId, connection);
    const once = key.startsWith("once");
    const connect = (): void => {
      connection.timer = null;
      let ended = false;
      // A stream closed when the job finished is opened again here: until it answers it is connecting, never closed.
      const current = jobOf(store.getState(), jobId).connection;
      store.dispatch((state) =>
        setConnection(state, jobId, current === "open" ? "reconnecting" : current === "closed" ? "connecting" : current));
      follow(jobId, (event) => {
        if (event.type === "end") ended = true;
        store.dispatch((state) => applyEvent(state, jobId, event));
      }, connection.abort.signal)
        .catch(() => undefined)
        .finally(() => {
          if (connection.abort.signal.aborted) return;
          if (ended || once) {
            store.dispatch((state) => setConnection(state, jobId, "closed"));
            return;
          }
          store.dispatch((state) => setConnection(state, jobId, "reconnecting"));
          connection.timer = timers.set(connect, reconnectDelayMs);
        });
    };
    connect();
  };

  const sync = (): void => {
    const state = store.getState();
    const wanted = new Map<string, string>();
    for (const jobId of wantedJobs(state)) {
      const key = wantedKey(state, jobId);
      if (key !== null) wanted.set(jobId, key);
    }
    for (const jobId of [...connections.keys()]) {
      if (connections.get(jobId)?.key !== wanted.get(jobId)) close(jobId);
    }
    for (const [jobId, key] of wanted) {
      if (!connections.has(jobId)) open(jobId, key);
    }
  };

  const unsubscribe = store.subscribe(sync);
  sync();
  return () => {
    unsubscribe();
    for (const jobId of [...connections.keys()]) close(jobId);
  };
}
