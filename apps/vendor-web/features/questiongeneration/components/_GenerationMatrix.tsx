"use client";

import { useEffect, useState, type KeyboardEvent, type ReactElement } from "react";
import { Alert, Button, cn, DisclosureChevron } from "@pte/ui";
import {
  GENERATION_CEFR_LEVELS,
  GENERATION_SECTIONS,
  MATRIX_ROW_GRID,
  type GenerationSection,
} from "../dialogConstants";
import type { GenerationSelectionState } from "../hooks/useGenerationSelection";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";
import { rowTotal } from "../utils/generationCefr";
import { levelTotals, type MatrixTaskType } from "../utils/generationMatrix";
import { selectionTotal } from "../utils/generationSelection";
import { nextCellIndex } from "../utils/matrixKeyboard";
import { taskTypeLabel } from "../utils/taskTypeLabel";
import { GenerationMatrixRow } from "./_GenerationMatrixRow";

interface GenerationMatrixProps {
  taskTypes: readonly MatrixTaskType[];
  state: GenerationSelectionState;
  messages: DialogMessages;
  /** The server paints AI pictures for Describe Image. */
  pictureEnabled: boolean;
}

const CELL_SELECTOR = "input[data-matrix-cell]";
const REMOVED_NOTICE_MS = 8000;

/** Up, down and Enter move between the cells like in a spreadsheet; every other key keeps its own meaning. */
const moveBetweenCells = (event: KeyboardEvent<HTMLDivElement>): void => {
  const target = event.target;
  if (!(target instanceof HTMLInputElement) || !target.matches(CELL_SELECTOR)) return;
  const cells = Array.from(event.currentTarget.querySelectorAll<HTMLInputElement>(CELL_SELECTOR));
  const next = nextCellIndex(event.key, cells.indexOf(target), cells.length, GENERATION_CEFR_LEVELS.length);
  if (next === null) return;
  event.preventDefault();
  cells[next]?.focus();
  cells[next]?.select();
};

const toggleOne = (
  closed: ReadonlySet<GenerationSection>,
  section: GenerationSection,
): ReadonlySet<GenerationSection> => {
  const next = new Set(closed);
  if (!next.delete(section)) next.add(section);
  return next;
};

/** Anything still open closes; with everything closed they all open again. */
const toggleAll = (
  sections: readonly GenerationSection[],
  closed: ReadonlySet<GenerationSection>,
): ReadonlySet<GenerationSection> => (closed.size < sections.length ? new Set(sections) : new Set());

const HEADER_CLASS = "text-xs font-medium uppercase text-[var(--ink-muted)]";

/** One skill: a header that folds the group and says how much of it is used, then its task types. */
const SectionGroup = ({
  section,
  types,
  state,
  messages,
  pictureEnabled,
  selectedOnly,
  isOpen,
  onToggle,
}: {
  section: GenerationSection;
  types: readonly MatrixTaskType[];
  selectedOnly: boolean;
  isOpen: boolean;
  onToggle: () => void;
} & Omit<GenerationMatrixProps, "taskTypes">): ReactElement | null => {
  const rows = state.selection.rows.filter((row) => row.section === section);
  const summary = formatMessage(messages.matrixSectionSummary, {
    types: rows.length,
    all: types.length,
    items: rows.reduce((sum, row) => sum + rowTotal(row), 0),
  });
  // A group holding questions is marked, so one left over from an earlier shortcut is not missed when folded or far down.
  const hasQuestions = rows.length > 0;
  const shown = selectedOnly
    ? types.filter((type) => rows.some((row) => row.taskType === type.taskType && rowTotal(row) > 0))
    : types;
  if (selectedOnly && shown.length === 0) return null;
  return (
    <div className="border-t border-[var(--shell-border)] first:border-t-0">
      <button
        type="button"
        aria-expanded={isOpen}
        onClick={onToggle}
        className={cn(
          "sticky top-4 z-10 flex w-full items-center gap-2 border-l-4 px-3 py-2 text-left",
          hasQuestions
            ? "border-[var(--brand)] bg-[color-mix(in_srgb,var(--brand)_10%,var(--surface-card))]"
            : "border-transparent bg-[var(--surface-subtle)]",
        )}
      >
        <DisclosureChevron expanded={isOpen} />
        <span className="text-sm font-semibold text-[var(--ink-primary)]">
          {messages[`skill${section}`]}
        </span>
        <span
          className={cn(
            "text-xs",
            hasQuestions ? "font-medium text-[var(--brand)]" : "text-[var(--ink-muted)]",
          )}
        >
          {summary}
        </span>
      </button>
      {isOpen
        ? shown.map((type) => (
            <GenerationMatrixRow
              key={type.taskType}
              type={type}
              row={state.selection.rows.find((row) => row.taskType === type.taskType)}
              messages={messages}
              onCellChange={(level, value) => state.setCell(type, level, value)}
              onChange={(patch) => state.update(type.taskType, patch)}
              onRemove={() => state.removeRow(type.taskType)}
              pictureEnabled={pictureEnabled}
            />
          ))
        : null}
    </div>
  );
};

/** Task types × CEFR levels: each cell is how many questions of that type to write at that level. */
export const GenerationMatrix = ({
  taskTypes,
  state,
  messages,
  pictureEnabled,
}: GenerationMatrixProps): ReactElement => {
  const [selectedOnly, setSelectedOnly] = useState(false);
  const [closedSections, setClosedSections] = useState<ReadonlySet<GenerationSection>>(new Set());
  const [removedName, setRemovedName] = useState<string | null>(null);
  useEffect(() => {
    if (removedName === null) return undefined;
    const timer = window.setTimeout(() => setRemovedName(null), REMOVED_NOTICE_MS);
    return () => window.clearTimeout(timer);
  }, [removedName]);
  // A removed row is easy to miss far down the table, so the removal is said (with its undo) where the user is.
  const trackedState: GenerationSelectionState = {
    ...state,
    removeRow: (taskType) => {
      state.removeRow(taskType);
      setRemovedName(taskTypeLabel(taskType));
    },
  };
  const selectedCount = state.selection.rows.length;
  if (taskTypes.length === 0) return <Alert tone="warning">{messages.noTaskTypes}</Alert>;
  const sections = GENERATION_SECTIONS.filter((section) =>
    taskTypes.some((type) => type.section === section),
  );
  const anyOpen = closedSections.size < sections.length;
  return (
    <div className="space-y-2">
      {/* The table's own controls (clear, undo, filter) sit right above it, not among the shortcuts. */}
      <div className="flex justify-end gap-2">
        <Button
          size="sm"
          variant="secondary"
          disabled={state.selection.rows.length === 0}
          onClick={state.clear}
        >
          {messages.matrixClear}
        </Button>
        <Button
          size="sm"
          variant="secondary"
          title={messages.matrixUndoHint}
          disabled={!state.canUndo}
          onClick={state.undo}
        >
          {messages.matrixUndo}
        </Button>
        <Button
          size="sm"
          variant={selectedOnly && selectedCount > 0 ? "primary" : "secondary"}
          aria-pressed={selectedOnly}
          // Nothing ticked: there is nothing to narrow the list to.
          disabled={selectedCount === 0 || selectedCount === taskTypes.length}
          onClick={() => setSelectedOnly((value) => !value)}
        >
          {formatMessage(messages.matrixShowSelected, { count: selectedCount, all: taskTypes.length })}
        </Button>
      </div>
      {/* overflow-clip rounds the corners without making a scroll container (overflow-hidden would stop the headers
          sticking), so the sticky headers need no corners of their own, which would show the rows behind. They stick
          at -top-4 (the modal body has 1rem of padding above, which would otherwise show scrolling rows) and every
          background is opaque so rows never show through. */}
      <div
        className="overflow-clip rounded-lg border border-[var(--shell-border)]"
        onKeyDown={moveBetweenCells}
      >
      <div
        className={cn(
          MATRIX_ROW_GRID,
          "sticky -top-4 z-20 border-b border-[var(--shell-border)] bg-[var(--surface-card)] px-3 py-2",
          HEADER_CLASS,
        )}
      >
        {/* Collapsing every skill sits in the sticky column header, so it stays at hand while scrolling. The ml-1
            lines its chevron up with the section chevrons, which sit behind a 4px left border. */}
        <button
          type="button"
          aria-expanded={anyOpen}
          aria-label={anyOpen ? messages.matrixCollapseAll : messages.matrixExpandAll}
          title={anyOpen ? messages.matrixCollapseAll : messages.matrixExpandAll}
          onClick={() => setClosedSections(toggleAll(sections, closedSections))}
          className="ml-1 flex items-center gap-2 text-left hover:text-[var(--ink-primary)]"
        >
          <DisclosureChevron expanded={anyOpen} />
          {messages.taskTypeColumn}
        </button>
        {GENERATION_CEFR_LEVELS.map((level) => (
          <span key={level} title={messages[`cefrName${level}`]} className="text-center">
            {level}
          </span>
        ))}
        <span className="text-right">{messages.matrixTotalColumn}</span>
        <span />
      </div>
      {sections.map((section) => (
        <SectionGroup
          key={section}
          section={section}
          types={taskTypes.filter((type) => type.section === section)}
          state={trackedState}
          messages={messages}
          pictureEnabled={pictureEnabled}
          selectedOnly={selectedOnly && selectedCount > 0}
          isOpen={!closedSections.has(section)}
          onToggle={() => setClosedSections(toggleOne(closedSections, section))}
        />
      ))}
      <div
        className={cn(
          MATRIX_ROW_GRID,
          "border-t border-[var(--shell-border)] bg-[var(--surface-subtle)] px-3 py-2 text-sm font-semibold tabular-nums",
        )}
      >
        <span className={HEADER_CLASS}>{messages.matrixLevelTotalRow}</span>
        {GENERATION_CEFR_LEVELS.map((level) => (
          <span key={level} className="text-center">
            {levelTotals(state.selection)[level]}
          </span>
        ))}
        <span className="text-right">{selectionTotal(state.selection)}</span>
        <span />
      </div>
      </div>
      {removedName !== null ? (
        <div
          role="status"
          className="sticky -bottom-4 z-30 flex items-center justify-between gap-3 rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] px-3 py-2 text-sm shadow-lg"
        >
          <span>{formatMessage(messages.rowRemovedNotice, { name: removedName })}</span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              state.undo();
              setRemovedName(null);
            }}
          >
            {messages.rowRemovedUndo}
          </Button>
        </div>
      ) : null}
    </div>
  );
};
