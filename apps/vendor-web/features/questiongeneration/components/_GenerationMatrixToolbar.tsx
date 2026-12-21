"use client";

import { useState, type ReactElement } from "react";
import type { QuestionGenerationPreset } from "@pte/api-client";
import { Alert, Button, cn, ConfirmDialog, TableNumberInput } from "@pte/ui";
import {
  GENERATION_CELL_MAX,
  GENERATION_FILL_EACH_COUNT,
  GENERATION_SECTIONS,
} from "../dialogConstants";
import type { GenerationSelectionState } from "../hooks/useGenerationSelection";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";
import { isFillEachActive, type MatrixTaskType } from "../utils/generationMatrix";
import { isSplitRow } from "../utils/generationCefr";
import {
  isPresetActive,
  selectionTotal,
  type GenerationSelection,
  type PresetKind,
} from "../utils/generationSelection";
import type { CefrShare } from "../utils/generationMix";

interface MatrixToolbarProps {
  taskTypes: readonly MatrixTaskType[];
  presets: readonly QuestionGenerationPreset[];
  /** The active template's CEFR mix, which the "full exam" preset spreads its questions over. */
  shares: readonly CefrShare[];
  supported: ReadonlySet<string>;
  cap: number;
  last: GenerationSelection | null;
  state: GenerationSelectionState;
  messages: DialogMessages;
}

/** A whole count from 1 to the cell maximum, or null (empty, zero, negative, too large). */
function parsePerType(text: string): number | null {
  const value = Number(text);
  return text.trim() !== "" && Number.isInteger(value) && value >= 1 && value <= GENERATION_CELL_MAX
    ? value
    : null;
}

/** Shortcuts that fill the matrix in one click; every one of them can be undone. */
export const GenerationMatrixToolbar = ({
  taskTypes,
  presets,
  shares,
  supported,
  cap,
  last,
  state,
  messages,
}: MatrixToolbarProps): ReactElement => {
  const presetKinds: PresetKind[] =
    presets.length === 0
      ? []
      : [
          "FULL",
          ...GENERATION_SECTIONS.filter((section) =>
            presets.some((preset) => preset.section === section),
          ),
        ];
  // Typed freely (it can be cleared); applied only when the button is clicked, never while typing.
  const [perTypeText, setPerTypeText] = useState(String(GENERATION_FILL_EACH_COUNT));
  const perType = parsePerType(perTypeText);
  const [confirmFill, setConfirmFill] = useState(false);
  // "Apply to all" rewrites every row: ask first when that would replace numbers already in the table.
  const wouldReplace =
    perType !== null &&
    state.selection.rows.some(
      (row) => isSplitRow(row) || row.cefrLevel !== state.selection.defaultCefr || row.count !== perType,
    );
  // Lit right after the click (the selection it produced), and whenever the matrix is exactly "N per type".
  const fillEachActive =
    (state.filledSelection !== null && state.filledSelection === state.selection) ||
    (perType !== null && isFillEachActive(state.selection, taskTypes, perType));
  const presetLabel = (kind: PresetKind): string =>
    kind === "FULL" ? messages.presetFull : messages[`preset${kind}`];
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-[var(--ink-muted)]">{messages.matrixStartFrom}</span>
        {last ? (
          <Button
            size="sm"
            variant="secondary"
            disabled={fillEachActive}
            title={messages.matrixSameAsLastHint}
            onClick={() => state.restore(last)}
          >
            {messages.matrixSameAsLast}
          </Button>
        ) : null}
        <span className="flex items-center gap-2 rounded-lg border border-[var(--shell-border)] px-2 py-1">
          <span className="text-sm text-[var(--ink-secondary)]">{messages.matrixFillEachLead}</span>
          <TableNumberInput
            width="sm"
            min={1}
            max={GENERATION_CELL_MAX}
            aria-label={messages.matrixFillEachCount}
            aria-invalid={perType === null || undefined}
            className={cn("text-center", perType === null && "border-[var(--blush-action)]")}
            value={perTypeText}
            onChange={(event) => setPerTypeText(event.target.value)}
          />
          <Button
            size="sm"
            variant={fillEachActive ? "primary" : "secondary"}
            aria-pressed={fillEachActive}
            disabled={perType === null}
            onClick={() => {
              // Like the presets: a second click on the active shortcut takes it back off.
              if (fillEachActive) state.clear();
              else if (wouldReplace) setConfirmFill(true);
              else if (perType !== null) state.fillEach(taskTypes, perType, cap);
            }}
          >
            {messages.matrixFillEach}
          </Button>
        </span>
        {presetKinds.length > 0 ? (
          <>
            <span aria-hidden className="h-6 w-px bg-[var(--shell-border)]" />
            <span className="text-sm text-[var(--ink-muted)]">{messages.matrixPresetsLead}</span>
          </>
        ) : null}
        {presetKinds
          // Full means the whole exam per the template, which "fill evenly" contradicts, so it is hidden meanwhile.
          .filter((kind) => !(fillEachActive && kind === "FULL"))
          .map((kind) => {
            // The skill buttons combine freely; only "fill evenly" locks them (it already covers every skill).
            const active =
              !fillEachActive && isPresetActive(state.selection, presets, kind, supported);
            return (
              <Button
                key={kind}
                size="sm"
                variant={active ? "primary" : "secondary"}
                aria-pressed={active}
                disabled={fillEachActive}
                onClick={() => state.preset(kind, presets, cap, supported, shares)}
              >
                {presetLabel(kind)}
              </Button>
            );
          })}
        <span className="ml-auto flex gap-1">
          <Button
            size="sm"
            variant="ghost"
            disabled={state.selection.rows.length === 0}
            onClick={state.clear}
          >
            {messages.matrixClear}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            title={messages.matrixUndoHint}
            disabled={!state.canUndo}
            onClick={state.undo}
          >
            {messages.matrixUndo}
          </Button>
        </span>
      </div>
      {presetKinds.length > 0 ? (
        <p className="text-xs text-[var(--ink-muted)]">
          {formatMessage(messages.matrixCefrNote, { level: state.selection.defaultCefr })}
        </p>
      ) : null}
      {presetKinds.length > 0 ? (
        <p className="hidden text-sm text-[var(--ink-secondary)] xl:block">
          {formatMessage(messages.presetMultiplierHint, { count: state.multiplier })}
        </p>
      ) : null}
      {state.overCap !== null ? (
        <Alert tone="warning">
          {state.overCap.fillEach
            ? formatMessage(messages.fillEachOverCap, {
                perType: state.overCap.fillEach.perType,
                types: state.overCap.fillEach.typeCount,
                total: state.overCap.total,
                cap,
                max: Math.floor(cap / state.overCap.fillEach.typeCount),
              })
            : formatMessage(messages.presetOverCap, { total: state.overCap.total, cap })}
        </Alert>
      ) : null}
      <ConfirmDialog
        open={confirmFill}
        title={messages.fillEachConfirmTitle}
        description={formatMessage(messages.fillEachConfirmDescription, {
          total: selectionTotal(state.selection),
          perType: perType ?? perTypeText,
          level: state.selection.defaultCefr,
        })}
        confirmLabel={messages.fillEachConfirmReplace}
        cancelLabel={messages.fillEachConfirmKeep}
        tone="warning"
        onConfirm={() => {
          setConfirmFill(false);
          if (perType !== null) state.fillEach(taskTypes, perType, cap);
        }}
        onClose={() => setConfirmFill(false)}
      />
    </div>
  );
};
