import type { ReplayMark } from "../../questiongeneration/replay/store";

/**
 * What the batch page keeps of its replay across a reload or another tab of this browser, so the screen plays on
 * where it stood instead of jumping to the results. Dropped once the replay is over, or after a day.
 */
export interface SavedBatchReplay {
  /** The jobs still being replayed, in run order. */
  watched: string[];
  focusedId: string | null;
  /** Paused on screen while the server had already finished. */
  paused: boolean;
  marks: Record<string, ReplayMark>;
  /** When it was saved, in ms since the epoch. */
  savedAt: number;
}

/** A replay left unwatched this long is not resumed: the page shows the batch as the server has it. */
const KEEP_MS = 24 * 60 * 60 * 1000;

const keyOf = (batchId: string): string => `pte.batchReplay.${batchId}`;

const isMark = (value: unknown): value is ReplayMark =>
  typeof value === "object" && value !== null
  && typeof (value as ReplayMark).key === "string"
  && typeof (value as ReplayMark).rank === "number"
  && typeof (value as ReplayMark).charMilli === "number";

/** The saved replay of the batch, or null when there is none or it cannot be read. */
export function readBatchReplay(batchId: string): SavedBatchReplay | null {
  try {
    const raw = window.localStorage.getItem(keyOf(batchId));
    if (raw === null) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const saved = parsed as Partial<SavedBatchReplay>;
    if (!Array.isArray(saved.watched) || !saved.watched.every((id) => typeof id === "string")) return null;
    if (typeof saved.savedAt !== "number" || Date.now() - saved.savedAt > KEEP_MS) {
      window.localStorage.removeItem(keyOf(batchId));
      return null;
    }
    const marks = Object.fromEntries(Object.entries(saved.marks ?? {}).filter(([, mark]) => isMark(mark)));
    return {
      watched: saved.watched,
      focusedId: typeof saved.focusedId === "string" ? saved.focusedId : null,
      paused: saved.paused === true,
      marks,
      savedAt: saved.savedAt,
    };
  } catch {
    return null;
  }
}

/** Keeps the replay of the batch (null forgets it); a full or blocked storage only loses the resume. */
export function writeBatchReplay(batchId: string, saved: SavedBatchReplay | null): void {
  try {
    if (saved === null) window.localStorage.removeItem(keyOf(batchId));
    else window.localStorage.setItem(keyOf(batchId), JSON.stringify(saved));
  } catch {
    // Nothing to do: the page still works, it only starts over after a reload.
  }
}
