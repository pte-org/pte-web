"use client";

import { useCallback, useState } from "react";
import type { QuestionGenerationPreset } from "@pte/api-client";
import {
  GENERATION_DEFAULT_CEFR,
  GENERATION_DEFAULT_POOL,
  GENERATION_UNDO_LIMIT,
  type GenerationCefrLevel,
} from "../dialogConstants";
import { changeDefaultCefr, fillEachTaskType, setCell, type MatrixTaskType } from "../utils/generationMatrix";
import { singleLevelRows, spreadRows, type CefrShare } from "../utils/generationMix";
import {
  applyPreset,
  newRow,
  updateRow,
  type GenerationSelection,
  type PresetKind,
  type SelectionRow,
} from "../utils/generationSelection";

export type InitialTaskType = MatrixTaskType;

export interface GenerationSelectionState {
  selection: GenerationSelection;
  canUndo: boolean;
  /** The selection the last "fill evenly" click produced; it is the current one until anything else changes it. */
  filledSelection: GenerationSelection | null;
  fillEach: (types: readonly MatrixTaskType[], perType: number) => void;
  setShared: (
    patch: Partial<Pick<GenerationSelection, "pool" | "defaultCefr">>,
  ) => void;
  /** Own topics or picture kind of a row. */
  update: (taskType: string, patch: Partial<Pick<SelectionRow, "topicText" | "imageKind">>) => void;
  setCell: (type: MatrixTaskType, level: GenerationCefrLevel, value: number) => void;
  preset: (
    kind: PresetKind,
    presets: readonly QuestionGenerationPreset[],
    supported: ReadonlySet<string>,
    shares: readonly CefrShare[],
  ) => void;
  /** Undoes the template's CEFR spread: every row goes back to the default level. */
  singleLevel: () => void;
  /** Spreads the rows over the template's CEFR mix again, after "use the default level". */
  applyMix: (shares: readonly CefrShare[]) => void;
  /** Replaces the whole selection, e.g. with the one of the last started batch. */
  restore: (selection: GenerationSelection) => void;
  /** Takes one task type out of the table (its row, every level at once). */
  removeRow: (taskType: string) => void;
  clear: () => void;
  undo: () => void;
}

function initialSelection(initial?: InitialTaskType): GenerationSelection {
  return {
    pool: GENERATION_DEFAULT_POOL,
    defaultCefr: GENERATION_DEFAULT_CEFR,
    rows: initial ? [newRow(initial.taskType, initial.section, GENERATION_DEFAULT_CEFR)] : [],
  };
}

/** The popup's choices; every update makes a new selection (no mutation) and can be undone. */
export function useGenerationSelection(initial?: InitialTaskType): GenerationSelectionState {
  const [selection, setSelection] = useState<GenerationSelection>(() => initialSelection(initial));
  const [history, setHistory] = useState<GenerationSelection[]>([]);
  const [filledSelection, setFilledSelection] = useState<GenerationSelection | null>(null);

  const commit = useCallback(
    (next: GenerationSelection) => {
      setHistory((past) => [...past, selection].slice(-GENERATION_UNDO_LIMIT));
      setSelection(next);
    },
    [selection],
  );

  return {
    selection,
    canUndo: history.length > 0,
    filledSelection,
    fillEach: (types, count) => {
      const next = fillEachTaskType(selection, types, count);
      commit(next);
      setFilledSelection(next);
    },
    // Settings and topics are typed key by key: they are not undo steps, the undo button is for the matrix. A new
    // default level moves the rows on the old one, which is a matrix change, so that one can be undone.
    setShared: (patch) => {
      const { defaultCefr, ...rest } = patch;
      if (defaultCefr !== undefined && defaultCefr !== selection.defaultCefr) {
        commit({ ...changeDefaultCefr(selection, defaultCefr), ...rest });
        return;
      }
      setSelection((current) => ({ ...current, ...patch }));
    },
    update: (taskType, patch) => setSelection((current) => updateRow(current, taskType, patch)),
    setCell: (type, level, value) => commit(setCell(selection, type, level, value)),
    preset: (kind, presets, supported, shares) => {
      commit(applyPreset(selection, presets, kind, supported, shares));
    },
    singleLevel: () =>
      commit({
        ...selection,
        rows: singleLevelRows(selection.rows, selection.defaultCefr),
        spreadByMix: false,
        mixEdited: false,
        mixDropped: true,
      }),
    applyMix: (shares) =>
      commit({
        ...selection,
        rows: spreadRows(selection.rows, shares),
        spreadByMix: true,
        mixEdited: false,
        mixDropped: false,
      }),
    restore: (next) => commit(next),
    removeRow: (taskType) =>
      commit({
        ...selection,
        rows: selection.rows.filter((row) => row.taskType !== taskType),
        mixEdited: selection.spreadByMix ? true : selection.mixEdited,
      }),
    // An empty table has nothing left that the template mix spread.
    clear: () => commit({ ...selection, rows: [], spreadByMix: false, mixEdited: false, mixDropped: false }),
    undo: () => {
      const previous = history[history.length - 1];
      if (!previous) return;
      setHistory(history.slice(0, -1));
      setSelection(previous);
    },
  };
}
