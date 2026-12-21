"use client";

import { useCallback, useState } from "react";
import type { QuestionGenerationPreset } from "@pte/api-client";
import {
  GENERATION_DEFAULT_CEFR,
  GENERATION_DEFAULT_POOL,
  GENERATION_UNDO_LIMIT,
  PRESET_MULTIPLIER_MIN,
  type GenerationCefrLevel,
} from "../dialogConstants";
import { changeDefaultCefr, fillEachTaskType, setCell, type MatrixTaskType } from "../utils/generationMatrix";
import { singleLevelRows, type CefrShare } from "../utils/generationMix";
import {
  applyPreset,
  newRow,
  rescalePresetRows,
  updateRow,
  type GenerationSelection,
  type PresetKind,
  type PresetResult,
  type SelectionRow,
} from "../utils/generationSelection";

export type InitialTaskType = MatrixTaskType;

/** A refused shortcut: its total, and for "N per type" the numbers the author typed (null for the presets). */
export interface OverCapNotice {
  total: number;
  fillEach: { perType: number; typeCount: number } | null;
}

export interface GenerationSelectionState {
  selection: GenerationSelection;
  multiplier: number;
  /** The last shortcut refused for going above the batch cap, shown until the next change. */
  overCap: OverCapNotice | null;
  canUndo: boolean;
  /** The selection the last "fill evenly" click produced; it is the current one until anything else changes it. */
  filledSelection: GenerationSelection | null;
  /** False when refused (over the batch cap); the selection is then unchanged. */
  fillEach: (types: readonly MatrixTaskType[], perType: number, cap: number) => boolean;
  setMultiplier: (
    value: number,
    presets: readonly QuestionGenerationPreset[],
    cap: number,
    shares: readonly CefrShare[],
  ) => void;
  setShared: (
    patch: Partial<Pick<GenerationSelection, "pool" | "defaultCefr" | "sharedTopicText">>,
  ) => void;
  /** Own topics or picture kind of a row. */
  update: (taskType: string, patch: Partial<Pick<SelectionRow, "topicText" | "imageKind">>) => void;
  setCell: (type: MatrixTaskType, level: GenerationCefrLevel, value: number) => void;
  preset: (
    kind: PresetKind,
    presets: readonly QuestionGenerationPreset[],
    cap: number,
    supported: ReadonlySet<string>,
    shares: readonly CefrShare[],
  ) => void;
  /** Undoes the template's CEFR spread: every row goes back to the default level. */
  singleLevel: () => void;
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
    sharedTopicText: "",
    rows: initial ? [newRow(initial.taskType, initial.section, GENERATION_DEFAULT_CEFR)] : [],
  };
}

/** The popup's choices; every update makes a new selection (no mutation) and can be undone. */
export function useGenerationSelection(initial?: InitialTaskType): GenerationSelectionState {
  const [selection, setSelection] = useState<GenerationSelection>(() => initialSelection(initial));
  const [history, setHistory] = useState<GenerationSelection[]>([]);
  const [multiplier, setMultiplier] = useState(PRESET_MULTIPLIER_MIN);
  const [overCap, setOverCap] = useState<OverCapNotice | null>(null);
  const [filledSelection, setFilledSelection] = useState<GenerationSelection | null>(null);

  const commit = useCallback(
    (next: GenerationSelection) => {
      setOverCap(null);
      setHistory((past) => [...past, selection].slice(-GENERATION_UNDO_LIMIT));
      setSelection(next);
    },
    [selection],
  );

  const commitResult = useCallback(
    (result: PresetResult, fillEach: OverCapNotice["fillEach"] = null): boolean => {
      if (!result.ok) {
        setOverCap({ total: result.total, fillEach });
        return false;
      }
      commit(result.selection);
      return true;
    },
    [commit],
  );

  return {
    selection,
    multiplier,
    overCap,
    canUndo: history.length > 0,
    filledSelection,
    fillEach: (types, count, cap) => {
      const result = fillEachTaskType(selection, types, count, cap);
      if (!commitResult(result, { perType: count, typeCount: types.length })) return false;
      if (result.ok) setFilledSelection(result.selection);
      return true;
    },
    setMultiplier: (value, presets, cap, shares) => {
      if (commitResult(rescalePresetRows(selection, presets, multiplier, value, cap, shares)))
        setMultiplier(value);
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
    preset: (kind, presets, cap, supported, shares) => {
      commitResult(applyPreset(selection, presets, kind, multiplier, cap, supported, shares));
    },
    singleLevel: () =>
      commit({
        ...selection,
        rows: singleLevelRows(selection.rows, selection.defaultCefr),
        spreadByMix: false,
        mixEdited: false,
      }),
    restore: (next) => commit(next),
    removeRow: (taskType) =>
      commit({
        ...selection,
        rows: selection.rows.filter((row) => row.taskType !== taskType),
        mixEdited: selection.spreadByMix ? true : selection.mixEdited,
      }),
    // An empty table has nothing left that the template mix spread.
    clear: () => commit({ ...selection, rows: [], spreadByMix: false, mixEdited: false }),
    undo: () => {
      const previous = history[history.length - 1];
      if (!previous) return;
      setOverCap(null);
      setHistory(history.slice(0, -1));
      setSelection(previous);
    },
  };
}
