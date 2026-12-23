"use client";

import { useMemo, useState, type ReactElement } from "react";
import type { ExamAnswerKeyItem, ExamPreviewItem, ExamPreviewResponse } from "@pte/api-client";
import { Alert, Button } from "@pte/ui";
import { useExamQuestionText } from "../hooks/useExamQuestionText";
import {
  filterQuestions,
  NO_FILTERS,
  sortItems,
  type QuestionFilters,
} from "../utils/examQuestions";
import { ExamQuestionCard } from "./questions/_ExamQuestionCard";
import { ExamQuestionFilters } from "./questions/_ExamQuestionFilters";
import { ExamQuestionOverview } from "./questions/_ExamQuestionOverview";

export interface ExamAnswersState {
  shown: boolean;
  isLoading: boolean;
  isError: boolean;
  /** By snapshot item; empty until the key has been read. */
  byItem: ReadonlyMap<string, ExamAnswerKeyItem>;
  onToggle: () => void;
}

interface ExamPreviewContentProps {
  preview: ExamPreviewResponse;
  answers: ExamAnswersState;
  isReported: (questionPublicId: string) => boolean;
  /** Omitted when questions cannot be reported from here. */
  onReport?: (item: ExamPreviewItem) => void;
}

export const ExamPreviewContent = ({
  preview,
  answers,
  isReported,
  onReport,
}: ExamPreviewContentProps): ReactElement => {
  const text = useExamQuestionText();
  const [filters, setFilters] = useState<QuestionFilters>(NO_FILTERS);
  const [expandedIds, setExpandedIds] = useState<ReadonlySet<string>>(new Set());
  const items = useMemo(() => sortItems(preview.items), [preview.items]);
  const visible = filterQuestions(items, filters, isReported);
  const isFiltered = Object.values(filters).some(Boolean);
  const allExpanded =
    visible.length > 0 && visible.every((item) => expandedIds.has(item.snapshotItemPublicId));
  const reportedItem = (item: ExamPreviewItem): boolean =>
    Boolean(item.sourceQuestionPublicId && isReported(item.sourceQuestionPublicId));

  const toggle = (id: string): void =>
    setExpandedIds((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-4">
      <ExamQuestionOverview
        preview={preview}
        reportedCount={items.filter(reportedItem).length}
        filters={filters}
        onFilter={setFilters}
      />
      <ExamQuestionFilters items={items} filters={filters} onChange={setFilters} />
      <div className="flex flex-wrap items-center gap-2">
        <p role="status" className="mr-auto text-sm text-[var(--ink-secondary)]">
          {text("showing", { shown: visible.length, total: items.length })}
        </p>
        {isFiltered && (
          <Button variant="ghost" size="sm" onClick={() => setFilters(NO_FILTERS)}>
            {text("clearFilters")}
          </Button>
        )}
        <Button
          variant="secondary"
          size="sm"
          disabled={visible.length === 0}
          onClick={() =>
            setExpandedIds(
              allExpanded ? new Set() : new Set(visible.map((item) => item.snapshotItemPublicId)),
            )
          }
        >
          {text(allExpanded ? "collapseAll" : "expandAll")}
        </Button>
        <Button
          size="sm"
          aria-pressed={answers.shown}
          isLoading={answers.isLoading}
          onClick={answers.onToggle}
        >
          {text(
            answers.isLoading ? "loadingAnswers" : answers.shown ? "hideAnswers" : "showAnswers",
          )}
        </Button>
      </div>
      {answers.isError && <Alert tone="error">{text("answersError")}</Alert>}
      {visible.length === 0 && <Alert tone="info">{text("noMatch")}</Alert>}
      <div className="flex flex-col gap-2">
        {visible.map((item) => (
          <ExamQuestionCard
            key={item.snapshotItemPublicId}
            item={item}
            answer={
              answers.shown ? (answers.byItem.get(item.snapshotItemPublicId) ?? null) : null
            }
            expanded={expandedIds.has(item.snapshotItemPublicId)}
            onToggle={() => toggle(item.snapshotItemPublicId)}
            reported={reportedItem(item)}
            onReport={onReport && item.sourceQuestionPublicId ? () => onReport(item) : undefined}
          />
        ))}
      </div>
    </div>
  );
};
