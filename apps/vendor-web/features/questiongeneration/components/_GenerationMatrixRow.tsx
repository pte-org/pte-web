"use client";

import { useState, type ReactElement } from "react";
import type { QuestionGenerationImageKind } from "@pte/api-client";
import {
  ActionMenu,
  Chip,
  cn,
  Select,
  SlidersHorizontalIcon,
  TableNumberInput,
  TrashIcon,
  Textarea,
} from "@pte/ui";
import { DESCRIBE_IMAGE_TASK, GENERATION_IMAGE_KINDS } from "../constants";
import {
  GENERATION_CELL_MAX,
  GENERATION_CEFR_LEVELS,
  MATRIX_EMPTY_CELL,
  MATRIX_ROW_GRID,
  type GenerationCefrLevel,
} from "../dialogConstants";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";
import { rowTotal } from "../utils/generationCefr";
import { cellValue, type MatrixTaskType } from "../utils/generationMatrix";
import type { SelectionRow } from "../utils/generationSelection";
import { taskTypeLabel } from "../utils/taskTypeLabel";

interface MatrixRowProps {
  type: MatrixTaskType;
  row: SelectionRow | undefined;
  messages: DialogMessages;
  onCellChange: (level: GenerationCefrLevel, value: number) => void;
  onChange: (patch: Partial<Pick<SelectionRow, "topicText" | "imageKind">>) => void;
  /** Takes the whole row out: every level at once, instead of zeroing the cells one by one. */
  onRemove: () => void;
  /** The server paints AI pictures; when not, a Describe Image row can only ask for charts. */
  pictureEnabled: boolean;
}

const parseCell = (raw: string): number => {
  const value = Number.parseInt(raw, 10);
  return Number.isFinite(value) ? Math.min(Math.max(value, 0), GENERATION_CELL_MAX) : 0;
};

/** Own topics (and a Describe Image row's picture kind): options a row rarely needs, kept out of the grid. */
const RowOptions = ({
  type,
  row,
  messages,
  pictureEnabled,
  onChange,
}: Pick<MatrixRowProps, "type" | "messages" | "pictureEnabled" | "onChange"> & {
  row: SelectionRow;
}): ReactElement => (
  <div className="flex flex-wrap items-start gap-3 px-3 pb-3">
    {type.taskType === DESCRIBE_IMAGE_TASK ? (
      <ImageKindPicker
        type={type}
        row={row}
        messages={messages}
        pictureEnabled={pictureEnabled}
        onChange={onChange}
      />
    ) : null}
    <div className="min-w-[16rem] flex-1">
      <Textarea
        id={`generation-matrix-${type.taskType}-topics`}
        label={messages.topicsLabel}
        rows={2}
        value={row.topicText}
        onChange={(event) => onChange({ topicText: event.target.value })}
      />
    </div>
  </div>
);

/** The picture kind of a Describe Image row; an AI picture can only be asked for while the server has them on. */
const ImageKindPicker = ({
  type,
  row,
  messages,
  pictureEnabled,
  onChange,
}: Pick<MatrixRowProps, "type" | "messages" | "pictureEnabled" | "onChange"> & {
  row: SelectionRow;
}): ReactElement => (
  <div className="w-full md:w-72">
    <Select
      id={`generation-matrix-${type.taskType}-image`}
      label={messages.imageKindLabel}
      value={row.imageKind}
      helperText={pictureEnabled ? undefined : messages.imageKindPictureOff}
      options={GENERATION_IMAGE_KINDS.map((kind) => ({
        value: kind,
        label: messages[`imageKind${kind}`],
        disabled: kind === "PICTURE" && !pictureEnabled,
      }))}
      // The options are exactly the image kinds, so the chosen value is one of them.
      onChange={(event) => onChange({ imageKind: event.target.value as QuestionGenerationImageKind })}
    />
  </div>
);

/** What the row sets apart from the defaults, so a closed options panel still shows it. */
const RowBadges = ({
  type,
  row,
  messages,
}: Pick<MatrixRowProps, "type" | "messages"> & { row: SelectionRow }): ReactElement => (
  <>
    {type.taskType === DESCRIBE_IMAGE_TASK && row.imageKind !== "AUTO" ? (
      <Chip size="sm" className="ml-2 align-middle">{messages[`imageKind${row.imageKind}`]}</Chip>
    ) : null}
    {row.topicText.trim() !== "" ? (
      <Chip size="sm" className="ml-2 align-middle">{messages.rowOwnTopics}</Chip>
    ) : null}
  </>
);

/** One task type: a number per CEFR level, the row total and, once it has questions, its options menu. */
export const GenerationMatrixRow = ({
  type,
  row,
  messages,
  onCellChange,
  onChange,
  onRemove,
  pictureEnabled,
}: MatrixRowProps): ReactElement => {
  const [isOptionsOpen, setOptionsOpen] = useState(false);
  const name = taskTypeLabel(type.taskType);
  const total = row ? rowTotal(row) : 0;
  return (
    <div className="border-t border-[var(--shell-border)]">
      <div className={cn(MATRIX_ROW_GRID, "px-3 py-1.5")}>
        <span
          title={name}
          className={cn(
            "truncate text-sm",
            total > 0 ? "font-medium text-[var(--ink-primary)]" : "text-[var(--ink-secondary)]",
          )}
        >
          {name}
          {row ? <RowBadges type={type} row={row} messages={messages} /> : null}
        </span>
        {GENERATION_CEFR_LEVELS.map((level) => {
          const value = cellValue(row, level);
          return (
            <TableNumberInput
              key={level}
              width="sm"
              min={0}
              max={GENERATION_CELL_MAX}
              placeholder={MATRIX_EMPTY_CELL}
              aria-label={formatMessage(messages.matrixCellLabel, { taskType: name, level })}
              title={value > 0 ? undefined : messages.matrixEmptyCellHint}
              data-matrix-cell=""
              className={cn(
                "text-center",
                // Empty cells stay quiet (soft fill, no outline) so the filled ones stand out.
                value > 0
                  ? "border-[var(--brand)] bg-[var(--brand)]/10 font-semibold"
                  : "border-transparent bg-[var(--surface-subtle)]/50 placeholder:text-[var(--ink-muted)]/60 hover:bg-[var(--surface-subtle)]",
              )}
              value={value > 0 ? value : ""}
              onChange={(event) => onCellChange(level, parseCell(event.target.value))}
            />
          );
        })}
        <span
          className={cn(
            "text-right text-sm tabular-nums",
            total > 0 ? "font-semibold" : "text-[var(--ink-muted)]",
          )}
        >
          {total}
        </span>
        {row ? (
          <ActionMenu
            label={messages.matrixRowOptions}
            items={[
              {
                label: messages.matrixRowOptions,
                icon: SlidersHorizontalIcon,
                onSelect: () => setOptionsOpen((open) => !open),
              },
              { label: messages.rowRemove, icon: TrashIcon, onSelect: onRemove },
            ]}
          />
        ) : (
          <span />
        )}
      </div>
      {row && isOptionsOpen ? (
        <RowOptions
          type={type}
          row={row}
          messages={messages}
          pictureEnabled={pictureEnabled}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
};
