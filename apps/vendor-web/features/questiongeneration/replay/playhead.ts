import type { Playhead } from "./frameTypes";

/** Names the playhead of one question of one job. */
export const playheadKey = (jobId: string, index: number): string => `${jobId}:${index}`;

/** Two playheads that stand in the same place (so a frame in which nothing moved need not render again). */
export const samePlayhead = (left: Playhead, right: Playhead): boolean =>
  left.step === right.step &&
  left.charMilli === right.charMilli &&
  left.stepMs === right.stepMs &&
  left.placed === right.placed &&
  left.piecePhase === right.piecePhase &&
  left.phaseMs === right.phaseMs &&
  left.released === right.released;
