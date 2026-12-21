import type {
  QuestionGenerationBatchCreateRequest,
  QuestionGenerationImageKind,
  QuestionGenerationJobCreateRequest,
  QuestionGenerationPreset,
  QuestionGenerationQuotaResponse,
  QuestionGenerationTaskTypeResponse,
} from "@pte/api-client";
import { parseTopicHints, topicHintsError } from "../../batchgeneration/utils/batchForm";
import { DESCRIBE_IMAGE_TASK } from "../constants";
import {
  GENERATION_FALLBACK_SECONDS_PER_ITEM,
  type GenerationSection,
} from "../dialogConstants";
import { expandLevels, isSplitRow, rowTotal, type CefrLevelCounts } from "./generationCefr";
import { spreadRows, type CefrShare } from "./generationMix";

/** One ticked task type of the popup; it becomes one batch row, or one per CEFR level when split. */
export interface SelectionRow {
  taskType: string;
  section: string;
  /** The total; for a split row it always equals the sum of `levels`. */
  count: number;
  /** Ignored while `levels` is set. */
  cefrLevel: string;
  /** "Mixed levels": questions per CEFR level instead of one level. */
  levels?: CefrLevelCounts;
  /** Own topics, one per line; empty = the shared topics. */
  topicText: string;
  imageKind: QuestionGenerationImageKind;
}

export interface GenerationSelection {
  pool: string;
  defaultCefr: string;
  rows: readonly SelectionRow[];
  /** The rows were spread over the active template's CEFR mix by the "full exam" preset. */
  spreadByMix?: boolean;
  /** A cell was typed after the mix spread the rows: the table is no longer "the template mix", though it still rescales. */
  mixEdited?: boolean;
  /** "Use the default level" put the spread rows back on one level; the mix can be applied again from the note. */
  mixDropped?: boolean;
}

export type PresetKind = "FULL" | GenerationSection;
export type SubmitMode = "single" | "batch";
export type SelectionProblem =
  "EMPTY" | "COUNT" | "SPLIT_EMPTY" | "TOPICS" | "OVER_QUOTA";

export function newRow(
  taskType: string,
  section: string,
  cefrLevel: string,
  count = 1,
): SelectionRow {
  return { taskType, section, count, cefrLevel, topicText: "", imageKind: "AUTO" };
}

export function updateRow(
  selection: GenerationSelection,
  taskType: string,
  patch: Partial<Omit<SelectionRow, "taskType" | "section">>,
): GenerationSelection {
  return {
    ...selection,
    rows: selection.rows.map((row) => (row.taskType === taskType ? { ...row, ...patch } : row)),
  };
}

export function selectionTotal(selection: GenerationSelection): number {
  return selection.rows.reduce((sum, row) => sum + rowTotal(row), 0);
}

/** Remaining questions today, or null when no daily limit applies (or the server does not say). */
export function quotaRemaining(quota: QuestionGenerationQuotaResponse | undefined): number | null {
  if (!quota || quota.unlimited) return null;
  return quota.remaining ?? null;
}

/**
 * Fills the selection from the active template, one exam's worth: FULL replaces every row with the template counts; a
 * skill replaces only that skill's rows. Types the generator does not support are skipped. A batch has no size
 * cap: the daily limit, checked before the batch starts, is the only bound.
 */
function presetTaskTypes(
  presets: readonly QuestionGenerationPreset[],
  kind: PresetKind,
  supported: ReadonlySet<string>,
): QuestionGenerationPreset[] {
  return presets.filter(
    (preset) => supported.has(preset.taskType) && (kind === "FULL" || preset.section === kind),
  );
}

/**
 * True when the table holds what the preset makes: every task type it covers, each with its template count. A table that only happens to tick the same types (e.g. "N per type") does not light the preset.
 */
export function isPresetActive(
  selection: GenerationSelection,
  presets: readonly QuestionGenerationPreset[],
  kind: PresetKind,
  supported: ReadonlySet<string>,
): boolean {
  const chosen = presetTaskTypes(presets, kind, supported);
  return (
    chosen.length > 0 &&
    chosen.every((preset) =>
      selection.rows.some(
        (row) => row.taskType === preset.taskType && rowTotal(row) === preset.maxCount,
      ),
    )
  );
}

export function applyPreset(
  selection: GenerationSelection,
  presets: readonly QuestionGenerationPreset[],
  kind: PresetKind,
  supported: ReadonlySet<string>,
  shares: readonly CefrShare[] = [],
): GenerationSelection {
  const chosen = presetTaskTypes(presets, kind, supported);
  const full = kind === "FULL";
  const kept = full ? [] : selection.rows.filter((row) => row.section !== kind);
  // A second click on an already applied preset clears what it ticked, so the buttons work as toggles.
  if (isPresetActive(selection, presets, kind, supported))
    return {
      ...selection,
      rows: kept,
      spreadByMix: full ? false : selection.spreadByMix,
      mixEdited: full ? false : selection.mixEdited,
    };
  const presetRows = chosen.map((preset) =>
    newRow(preset.taskType, preset.section, selection.defaultCefr, preset.maxCount),
  );
  // A whole exam follows the template's CEFR mix; a single skill keeps the default level.
  const spread = full && shares.length > 0;
  return {
    ...selection,
    rows: [...kept, ...(spread ? spreadRows(presetRows, shares) : presetRows)],
    spreadByMix: full ? spread : selection.spreadByMix,
    mixEdited: full ? false : selection.mixEdited,
  };
}

/** U1: one item of the editor's own task type keeps the in-form preview; anything else is a batch. */
export function resolveSubmitMode(
  selection: GenerationSelection,
  currentTaskType: string | undefined,
): SubmitMode {
  const [only] = selection.rows;
  // A matrix edit keeps rows in their per-level form, so "one question" is read from the expanded levels.
  const levels = only ? expandLevels(only) : [];
  const singleItem = selection.rows.length === 1 && levels.length === 1 && levels[0].count === 1;
  return singleItem && (currentTaskType === undefined || only.taskType === currentTaskType)
    ? "single"
    : "batch";
}

function rowTopics(row: SelectionRow): string[] {
  return parseTopicHints(row.topicText);
}

function hasInvalidCount(row: SelectionRow): boolean {
  if (!isSplitRow(row)) return !Number.isInteger(row.count) || row.count < 1;
  return Object.values(row.levels).some((value) => !Number.isInteger(value) || value < 0);
}

export function validateSelection(
  selection: GenerationSelection,
  quota: QuestionGenerationQuotaResponse | undefined,
): SelectionProblem | null {
  if (selection.rows.length === 0) return "EMPTY";
  if (selection.rows.some(hasInvalidCount)) return "COUNT";
  if (selection.rows.some((row) => isSplitRow(row) && rowTotal(row) === 0)) return "SPLIT_EMPTY";
  if (selection.rows.some((row) => topicHintsError(rowTopics(row)))) return "TOPICS";
  const total = selectionTotal(selection);
  const remaining = quotaRemaining(quota);
  if (remaining !== null && total > remaining) return "OVER_QUOTA";
  return null;
}

/**
 * One batch row per ticked task type, or per level holding questions of a split one (the server splits large rows).
 * Each topic line is one question: a split type hands its lines to its levels in order, so two levels never reuse
 * the first topic, and the server leaves questions past the last line to the model.
 */
export function toBatchRequest(
  selection: GenerationSelection,
): QuestionGenerationBatchCreateRequest {
  return {
    pool: selection.pool,
    rows: selection.rows.flatMap((row) => {
      const topics = rowTopics(row);
      let used = 0;
      return expandLevels(row).map(({ cefrLevel, count }) => {
        const topicHints = topics.slice(used, used + count);
        used += count;
        return {
          taskType: row.taskType,
          cefrLevel,
          count,
          topicHints,
          imageKind: row.taskType === DESCRIBE_IMAGE_TASK ? row.imageKind : null,
        };
      });
    }),
  };
}

/** The single preview job (one question into the form, nothing saved): its first topic, one per job. */
export function toSingleJobRequest(
  selection: GenerationSelection,
): QuestionGenerationJobCreateRequest {
  const [row] = selection.rows;
  return {
    taskType: row.taskType,
    cefrLevel: expandLevels(row)[0]?.cefrLevel ?? row.cefrLevel,
    pool: selection.pool,
    topicHint: rowTopics(row)[0] ?? null,
    count: 1,
    saveQuestions: false,
    ...(row.taskType === DESCRIBE_IMAGE_TASK ? { imageKind: row.imageKind } : {}),
  };
}

/** Sequential run: questions × the task type's estimate. */
export function estimateSeconds(
  selection: GenerationSelection,
  taskTypes: readonly QuestionGenerationTaskTypeResponse[],
): number {
  const perItem = new Map(taskTypes.map((type) => [type.taskType, type.estimatedSecondsPerItem]));
  return selection.rows.reduce(
    (sum, row) =>
      sum + rowTotal(row) * (perItem.get(row.taskType) ?? GENERATION_FALLBACK_SECONDS_PER_ITEM),
    0,
  );
}
