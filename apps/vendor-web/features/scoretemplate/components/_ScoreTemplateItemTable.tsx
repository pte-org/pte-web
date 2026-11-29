"use client";

import type { ReactElement, ReactNode } from "react";
import {
  BookOpenIcon,
  Button,
  DataTable,
  GridIcon,
  HeadphoneIcon,
  MicIcon,
  PencilIcon,
  RowDragPreview,
  TrashIcon,
  DropZone,
  SectionedTableCard,
} from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { taskTypeLabel } from "../../questiongeneration/utils/taskTypeLabel";
import {
  EXAM_TEMPLATE_SECTIONS,
  SCORE_TEMPLATE_ALL_TAB,
  PALETTE_DROP_ATTRIBUTE,
  TASK_TYPE_DRAG_TYPE,
  SCORE_TEMPLATE_ITEM_HEADERS as RAW_SCORE_TEMPLATE_ITEM_HEADERS,
  SCORE_TEMPLATE_ROW_TEXT as RAW_SCORE_TEMPLATE_ROW_TEXT,
  SCORE_TEMPLATE_SECTION_LABELS as RAW_SECTION_LABELS,
  SCORE_TEMPLATE_TEXT as RAW_SCORE_TEMPLATE_TEXT,
} from "../constants";
import type { PoolSlot } from "../poolAvailability";
import { computeSkillWeightTotals } from "../skillWeightTotals";
import type { ScoreTemplateItemDraft, ScoreTemplateItemResponse } from "../types";
import { buildReadOnlyColumns, formatCountRange } from "./readOnlyTemplateColumns";
import {
  buildScoreTemplateColumns,
  type ScoreTemplateTableRow,
  type ScoreTemplateTableView,
} from "./scoreTemplateTableColumns";

const TABS_ID = "score-template-section-tabs";

const ICON_CLASS = "h-4 w-4";
/** Each skill's icon, in the colour the skill has on every other screen. */
const SECTION_ICONS: Record<string, ReactElement> = {
  SPEAKING: <MicIcon className={`${ICON_CLASS} text-[var(--sky-action)]`} />,
  WRITING: <PencilIcon className={`${ICON_CLASS} text-[var(--mint-action)]`} />,
  READING: <BookOpenIcon className={`${ICON_CLASS} text-[var(--cream-action)]`} />,
  LISTENING: <HeadphoneIcon className={`${ICON_CLASS} text-[var(--blush-action)]`} />,
};

type PoolProps = {
  /** Approved-question coverage per task type; the column is hidden when omitted. */
  pool?: ReadonlyMap<string, PoolSlot>;
};

type ReadOnlyProps = PoolProps & {
  editable: false;
  items: ScoreTemplateItemResponse[];
};

type EditableProps = PoolProps & {
  editable: true;
  items: ScoreTemplateItemDraft[];
  onChange: (index: number, field: keyof ScoreTemplateItemDraft, value: string) => void;
  onRemove: (index: number) => void;
  /** Task type keys of the rows shown, in the order the admin just dragged them into. */
  onReorder: (orderedTaskTypeKeys: string[]) => void;
  /** Rendered at the right of the table's toolbar; receives the current tab ("ALL" or a skill). */
  renderToolbarAction?: (activeTab: string) => ReactNode;
  /** Rendered in the empty state of a tab that has no rows yet, e.g. a button to add the first one. */
  renderEmptyAction?: (activeTab: string) => ReactNode;
  /** Rendered in the side column under the tab rail; receives the current tab, so it can follow the filter. */
  renderPalette?: (activeTab: string) => ReactNode;
  /** Receives what an item dragged from the palette carries when it is dropped on the rows. */
  onDropTaskType?: (payload: string) => void;
};

type ScoreTemplateItemTableProps = (ReadOnlyProps | EditableProps) & {
  /** Shown under the skill tab rail, in the same side column (e.g. the template's details). */
  sidePanel?: ReactNode;
  /** Page actions of a read-only template, placed at the right of the table header. */
  headerActions?: ReactNode;
  /** The view the table opens on; defaults to the exam structure (counts and timing). */
  initialView?: ScoreTemplateTableView;
  /** Readable name of a task type code in the read-only table; defaults to the code in Title Case. */
  getTaskLabel?: (code: string) => string;
};

/**
 * Task types of a score template: a vertical skill tab rail on the left and, on the right,
 * the selected skill's rows in the common DataTable ("All" lists every skill). A switch above
 * the table picks which fields the rows show (structure or weights), so a row never needs
 * more columns than fit. Shared by the read-only detail view and the DRAFT editor, where the
 * numeric cells become inputs and each row gets a menu to remove it.
 */
export const ScoreTemplateItemTable = (props: ScoreTemplateItemTableProps): ReactElement => {
  const H = useAdminCopy(RAW_SCORE_TEMPLATE_ITEM_HEADERS);
  const T = useAdminCopy(RAW_SCORE_TEMPLATE_TEXT);
  const ROW = useAdminCopy(RAW_SCORE_TEMPLATE_ROW_TEXT);
  const sectionLabels = useAdminCopy(RAW_SECTION_LABELS);
  const allSectionsLabel = useAdminCopy("All sections");
  const skillHeader = useAdminCopy("Skill");
  const secondsUnit = useAdminCopy("seconds");
  const minutesUnit = useAdminCopy("minutes");
  const totalLabel = useAdminCopy("Total");
  const taskTypesLabel = useAdminCopy("task types");
  const getTaskLabel = props.getTaskLabel ?? taskTypeLabel;
  const emptyTitle = useAdminCopy("No score template items");
  const getSectionLabel = (section: string): string =>
    sectionLabels[section as keyof typeof sectionLabels] ?? section;

  const allRows: ScoreTemplateTableRow[] = props.items.map((item, index) => ({ item, index }));
  // Totals cover every row, not just the tab's: the backend checks the whole template.
  const weightMismatches = props.editable
    ? new Map(
        computeSkillWeightTotals(props.items)
          .filter((entry) => !entry.isValid)
          .map((entry) => [`${entry.skill.toLowerCase()}Weight`, entry.total]),
      )
    : undefined;
  // Only the editor takes dragged-in task types; the read-only page shows the rows as they are.
  const dropHandler = props.editable ? props.onDropTaskType : undefined;

  return (
    <SectionedTableCard<ScoreTemplateTableView>
      id={TABS_ID}
      sections={EXAM_TEMPLATE_SECTIONS.map((section) => ({
        id: section,
        label: getSectionLabel(section),
        icon: SECTION_ICONS[section],
      }))}
      allIcon={<GridIcon className={`${ICON_CLASS} text-[var(--ink-secondary)]`} />}
      allTabId={SCORE_TEMPLATE_ALL_TAB}
      allLabel={allSectionsLabel}
      countOf={(section) =>
        section === null
          ? allRows.length
          : allRows.filter((row) => row.item.section === section).length
      }
      views={[
        { id: "STRUCTURE", label: ROW.VIEW_STRUCTURE },
        { id: "WEIGHTS", label: ROW.VIEW_WEIGHTS },
      ]}
      defaultView={props.initialView ?? "STRUCTURE"}
      viewAriaLabel={ROW.VIEW_LABEL}
      sidePanel={({ activeTab }) => {
        const palette = props.editable ? props.renderPalette?.(activeTab) : undefined;
        return palette ? (
          <>
            {palette}
            {props.sidePanel}
          </>
        ) : (
          props.sidePanel
        );
      }}
    >
      {({ activeTab, showSection, view, viewTabs }) => {
        const rows = allRows.filter(
          (row) => activeTab === SCORE_TEMPLATE_ALL_TAB || row.item.section === activeTab,
        );
        const columns = props.editable
          ? buildScoreTemplateColumns({
              view,
              showSection,
              headers: H,
              poolCopy: { ok: T.POOL_OK, short: T.POOL_SHORT },
              getSectionLabel,
              pool: props.pool,
              weightMismatches,
              onChange: props.onChange,
            })
          : buildReadOnlyColumns({
              view,
              headers: {
                taskType: H.TASK_TYPE,
                skill: skillHeader,
                questions: H.QUESTION_COUNT,
                prep: ROW.PREP,
                response: ROW.RESPONSE,
                overall: H.OVERALL_WEIGHT,
                speaking: H.SPEAKING_WEIGHT,
                writing: H.WRITING_WEIGHT,
                reading: H.READING_WEIGHT,
                listening: H.LISTENING_WEIGHT,
              },
              partTimed: H.PART_TIMED,
              secondsUnit,
              minutesUnit,
              getSectionLabel,
              getTaskLabel,
            });
        // A read-only template is a fixed 22 rows, so they all show at once; the total line replaces the pager.
        const totalMin = rows.reduce((sum, row) => sum + Number(row.item.minCount), 0);
        const totalMax = rows.reduce((sum, row) => sum + Number(row.item.maxCount), 0);
        // The editor drags rows, so it shows every row (a drop must see the whole order) and keys
        // rows by task type: an index key would change on every move. The table is not re-keyed per
        // tab: remounting replays its fade-in and flickers; it returns to page 1 on its own.
        const table = (
          <DataTable
            showSearch={false}
            toolbar={viewTabs}
            columns={columns}
            rows={rows}
            getRowKey={(row) => row.item.taskTypeKey}
            emptyTitle={emptyTitle}
            density="compact"
            clientSidePagination={false}
            toolbarActions={props.editable ? props.renderToolbarAction?.(activeTab) : props.headerActions}
            emptyAction={props.editable ? props.renderEmptyAction?.(activeTab) : undefined}
            rowActions={
              props.editable
                ? (row) => (
                    <Button
                      variant="danger"
                      appearance="ghost"
                      size="sm"
                      iconOnly
                      aria-label={T.REMOVE_TYPE}
                      onClick={() => props.onRemove(row.index)}
                    >
                      <TrashIcon className="h-4 w-4" />
                    </Button>
                  )
                : undefined
            }
            rowActionsHeader={<span className="sr-only">{ROW.ACTIONS_LABEL}</span>}
            onReorderRows={props.editable ? props.onReorder : undefined}
            rowDropOut={
              props.editable
                ? {
                    targetSelector: `[${PALETTE_DROP_ATTRIBUTE}]`,
                    onDrop: (key) => {
                      const row = allRows.find((candidate) => candidate.item.taskTypeKey === key);
                      if (row) props.onRemove(row.index);
                    },
                    renderPreview: (key) => <RowDragPreview label={key} />,
                  }
                : undefined
            }
            reorderHandleLabel={ROW.DRAG_HANDLE}
          />
        );
        if (props.editable) {
          return dropHandler ? (
            <DropZone accept={TASK_TYPE_DRAG_TYPE} onDropPayload={dropHandler}>
              {table}
            </DropZone>
          ) : (
            table
          );
        }
        return (
          <>
            {table}
            <p className="border-t border-[var(--shell-border)] px-4 py-3 text-sm text-[var(--ink-secondary)]">
              <span className="font-semibold text-[var(--ink-primary)]">{`${totalLabel}: `}</span>
              {`${rows.length} ${taskTypesLabel} · ${formatCountRange(totalMin, totalMax)} ${ROW.QUESTIONS_SUFFIX}`}
            </p>
          </>
        );
      }}
    </SectionedTableCard>
  );
};
