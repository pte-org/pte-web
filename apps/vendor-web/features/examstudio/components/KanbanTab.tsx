"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { Select, useLocale } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { useAdminSearchText } from "@/features/i18n/adminSearchCopy";
import type { Question } from "@/features/questionbank/types";
import { EXAM_STUDIO_TEXT, KANBAN_COLUMN_MAX_SIZE } from "../constants";
import { KanbanCardActions } from "./_KanbanCardActions";
import { useKanbanActor } from "../hooks/useKanbanActor";
import { useKanbanMoves } from "../hooks/useKanbanMoves";
import { useStudioLocation } from "../hooks/useStudioLocation";
import { useUrlSearch } from "../hooks/useUrlSearch";
import { columnOf, KANBAN_COLUMNS, moveVerdict, type KanbanColumn } from "../kanbanTransitions";
import { formatRelativeTime } from "../relativeTime";
import type { StudioTile } from "../types";
import { BoardToolbar } from "./_BoardToolbar";
import { CefrFilter, SectionFilter } from "./_BoardFilters";
import { KanbanColumnView } from "./_KanbanColumn";
import { ColumnBulkAction, type ColumnBulkStep } from "./_ColumnBulkAction";

interface KanbanTabProps {
  tiles: StudioTile[];
  templatePublicId: string;
  /** What starts the toolbar row, such as the choice of board. */
  leading?: ReactNode;
}

export const KanbanTab = ({ tiles, templatePublicId, leading }: KanbanTabProps): ReactElement => {
  const text = useAdminCopy(EXAM_STUDIO_TEXT);
  const searchText = useAdminSearchText("questionContent");
  const viewLabel = useAdminCopy("View");
  const { read, patch } = useStudioLocation();
  const taskType = read("kt") ?? "";
  const section = read("ks") ?? "";
  const cefrLevel = read("kc") ?? "";
  const { input: search, setInput: setSearch, settled: query } = useUrlSearch("kq");
  // The card being dragged is kept whole: it may come from a column the others do not load.
  const [dragged, setDragged] = useState<Question | null>(null);
  const { locale } = useLocale();
  const actor = useKanbanActor();
  const canReview = actor.canReview;
  const { move, movingId } = useKanbanMoves(templatePublicId, actor);

  const titles: Record<KanbanColumn, string> = {
    draft: text.STATUS_DRAFT,
    pending: text.STATUS_PENDING,
    approved: text.STATUS_PUBLISHED,
    archived: text.STATUS_ARCHIVED,
  };
  // The server moves every question at a step, so the buttons only stand on a board that shows every question;
  // approving all is for reviewers, as one approval is.
  const unfiltered = taskType === "" && section === "" && cefrLevel === "" && query === "";
  const bulkStep: Partial<Record<KanbanColumn, ColumnBulkStep>> = unfiltered
    ? { draft: "submit", ...(canReview ? { pending: "approve" as const } : {}) }
    : {};
  const dropOn = (column: KanbanColumn): void => {
    const card = dragged;
    setDragged(null);
    if (card && movingId !== card.id && columnOf(card) !== column) move(card, column);
  };

  return (
    <div className="space-y-4">
      <BoardToolbar
        searchLabel={searchText.ariaLabel}
        placeholder={searchText.placeholder}
        search={search}
        onSearch={setSearch}
        end={leading}
      >
        <SectionFilter
          value={section}
          // A task type of another section no longer applies once the section changes.
          onChange={(value) => patch({ ks: value || null, kt: null })}
        />
        <Select
          aria-label={text.KANBAN_ALL_TYPES}
          value={taskType}
          onChange={(event) => patch({ kt: event.target.value || null })}
          size="md"
          variant="table"
          className="min-w-[190px]"
          options={[
            { value: "", label: text.KANBAN_ALL_TYPES },
            ...tiles
              .filter((tile) => section === "" || tile.type.section === section)
              .map((tile) => ({ value: tile.key, label: tile.type.displayName })),
          ]}
        />
        <CefrFilter value={cefrLevel} onChange={(value) => patch({ kc: value || null })} />
      </BoardToolbar>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        {KANBAN_COLUMNS.map((column) => (
          <KanbanColumnView
            key={column}
            column={column}
            title={titles[column]}
            taskType={taskType}
            section={section}
            cefrLevel={cefrLevel}
            query={query}
            emptyLabel={text.EMPTY_COLUMN}
            loadError={text.KANBAN_LOAD_ERROR}
            viewLabel={viewLabel}
            dragLabel={text.KANBAN_DRAG}
            moreLabel={(remaining) => text.KANBAN_MORE.replace("{count}", String(remaining))}
            limitLabel={text.KANBAN_LIMIT.replace("200", String(KANBAN_COLUMN_MAX_SIZE))}
            draggingId={dragged?.id ?? null}
            verdict={
              dragged && columnOf(dragged) !== column
                ? moveVerdict(dragged, column, actor)
                : null
            }
            lockedLabel={text.LOCKED_NEEDS_REVIEWER}
            rejectedLabel={(reason) => text.KANBAN_REJECTED.replace("{reason}", reason)}
            updatedLabel={(question) =>
              text.UPDATED.replace(
                "{time}",
                formatRelativeTime(question.updatedAt ?? "", new Date(), locale),
              )
            }
            onDragStart={setDragged}
            onDragEnd={() => setDragged(null)}
            onDropOn={dropOn}
            cardActions={(question) => (
              <KanbanCardActions
                question={question}
                actor={actor}
                isMoving={movingId === question.id}
                onMove={move}
              />
            )}
            headerAction={(total) => {
              const step = bulkStep[column];
              return step ? <ColumnBulkAction step={step} count={total} /> : null;
            }}
          />
        ))}
      </div>
    </div>
  );
};
