"use client";

import type { ReactElement, ReactNode } from "react";
import type { ScoreTemplateItemRequest } from "@pte/api-client";
import {
  BookOpenIcon,
  DataTable,
  GridIcon,
  HeadphoneIcon,
  MicIcon,
  PencilIcon,
  SectionedTableCard,
} from "@pte/ui";
import { sectionTone } from "@/lib/chipTones";
import { SKILLS } from "../constants";
import { useEditorText, useSkillLabels } from "../hooks/useTemplateText";
import type { CountField, TimeField } from "../utils/counts";
import type { PoolSlot } from "../utils/pool";
import { formatQuestionRange, questionRange } from "../utils/templateDisplay";
import { AddTaskTypeMenu, type AddableTaskType } from "./AddTaskTypeMenu";
import { buildTemplateColumns, removeRowButton, type TemplateTableView } from "./templateItemColumns";

interface TemplateItemsEditorProps {
  items: readonly ScoreTemplateItemRequest[];
  editable: boolean;
  onRemove: (taskTypeKey: string) => void;
  /** Called with the keys of every row in their new order, after a row is dragged to a new place. */
  onReorder?: (orderedKeys: string[]) => void;
  /** What can be added back from the default template; omitted when this template cannot take more. */
  addable?: readonly AddableTaskType[];
  onAdd?: (taskTypeKey: string) => void;
  onWeightChange: (taskTypeKey: string, skill: (typeof SKILLS)[number], value: number) => void;
  /** Called when the host changes the minimum or maximum number of questions of a task type. */
  onCountChange: (taskTypeKey: string, field: CountField, value: number) => void;
  /** Called when the host changes the prep or response seconds of a speaking or writing task type. */
  onTimeChange: (taskTypeKey: string, field: TimeField, seconds: number) => void;
  /** Cells the host may not change; omitted means every cell follows `editable`. */
  isWeightEditable?: (taskTypeKey: string, skill: (typeof SKILLS)[number]) => boolean;
  /** Published-question coverage per task type; the column is hidden when omitted. */
  pool?: ReadonlyMap<string, PoolSlot>;
  /** Panels beside the table (the exam duration), as on the platform template screen. */
  sidePanel?: ReactNode;
}

const TABLE_ID = "host-template-sections";
const ICON_CLASS = "h-4 w-4";
/** Each skill's icon, in the colour the skill has on every other screen. */
const SECTION_ICONS: Record<string, ReactElement> = {
  SPEAKING: <MicIcon className={`${ICON_CLASS} text-[var(--sky-action)]`} />,
  WRITING: <PencilIcon className={`${ICON_CLASS} text-[var(--mint-action)]`} />,
  READING: <BookOpenIcon className={`${ICON_CLASS} text-[var(--cream-action)]`} />,
  LISTENING: <HeadphoneIcon className={`${ICON_CLASS} text-[var(--blush-action)]`} />,
};
const ALL_TAB = "ALL";
const SECTION_ORDER = ["SPEAKING", "WRITING", "READING", "LISTENING"] as const;
const VIEWS: readonly TemplateTableView[] = ["STRUCTURE", "WEIGHTS"];

/**
 * The task types of a template: a row of skill tabs ("All" plus one per skill, each with its count) over the
 * selected skill's table, which switches between the exam structure (counts, stock) and the weights of every skill.
 */
export const TemplateItemsEditor = ({
  items,
  editable,
  onRemove,
  onReorder,
  addable = [],
  onAdd,
  onWeightChange,
  onCountChange,
  onTimeChange,
  isWeightEditable,
  pool,
  sidePanel,
}: TemplateItemsEditorProps): ReactElement => {
  const text = useEditorText();
  const labels = useSkillLabels();
  const rowsOf = (tab: string): ScoreTemplateItemRequest[] =>
    items.filter((item) => tab === ALL_TAB || item.section === tab);
  const sectionLabel = (section: string): string => labels[section as keyof typeof labels] ?? section;

  return (
    <SectionedTableCard<TemplateTableView>
      id={TABLE_ID}
      sections={SECTION_ORDER.map((section) => ({ id: section, label: labels[section], icon: SECTION_ICONS[section] }))}
      allTabId={ALL_TAB}
      allLabel={text.ALL_SECTIONS}
      allIcon={<GridIcon className={`${ICON_CLASS} text-[var(--ink-secondary)]`} />}
      countOf={(section) => rowsOf(section ?? ALL_TAB).length}
      views={VIEWS.map((id) => ({
        id,
        label: id === "STRUCTURE" ? text.VIEW_STRUCTURE : text.VIEW_WEIGHTS,
      }))}
      defaultView="STRUCTURE"
      viewAriaLabel={text.VIEW_LABEL}
      sidePanel={sidePanel ? () => sidePanel : undefined}
    >
      {({ activeTab, view, viewTabs }) => {
        const rows = rowsOf(activeTab);
        const addableHere = addable.filter((entry) => activeTab === ALL_TAB || entry.section === activeTab);
        return (
          <DataTable
            showSearch={false}
            density="compact"
            toolbar={viewTabs}
            toolbarActions={
              <>
                <span className="text-sm text-[var(--ink-secondary)]">
                  {(activeTab === ALL_TAB ? text.TOTAL_QUESTIONS : text.SECTION_QUESTIONS)
                    .replace("{label}", sectionLabel(activeTab))
                    .replace("{range}", formatQuestionRange(questionRange(rows)))}
                </span>
                {editable && onAdd && (
                  <AddTaskTypeMenu
                    entries={addableHere}
                    label={text.ADD_TYPE}
                    menuLabel={text.ADD_TYPE_MENU}
                    emptyHint={text.ADD_TYPE_NONE}
                    sectionLabel={sectionLabel}
                    sectionTone={sectionTone}
                    onAdd={onAdd}
                  />
                )}
              </>
            }
            columns={buildTemplateColumns({
              view,
              showSection: activeTab === ALL_TAB,
              editable,
              headers: {
                task: text.COL_TASK,
                skill: text.COL_SKILL,
                count: text.COL_COUNT,
                pool: text.COL_POOL,
                prep: text.COL_PREP,
                response: text.COL_RESPONSE,
                partTimed: text.COL_PART_TIMED,
              },
              skillLabels: labels,
              sectionLabel,
              pool,
              poolCopy: { ok: text.POOL_OK, short: text.POOL_SHORT },
              timeUnits: { second: text.SECONDS_SHORT, minute: text.MINUTES_SHORT },
              weightLockedText: text.WEIGHT_LOCKED,
              isWeightLocked: (key, skill) => editable && isWeightEditable?.(key, skill) === false,
              onWeightChange,
              countLabels: { minCount: text.COUNT_MIN, maxCount: text.COUNT_MAX },
              countInvalidText: text.COUNT_INVALID,
              onCountChange,
              onTimeChange,
              removeLabel: text.REMOVE,
              onRemove,
            })}
            rows={rows}
            getRowKey={(item) => item.taskTypeKey}
            emptyTitle={text.NO_TASKS}
            clientSidePagination={false}
            rowActions={
              editable ? (item) => removeRowButton({ removeLabel: text.REMOVE, onRemove }, item) : undefined
            }
            rowActionsHeader={<span className="sr-only">{text.REMOVE}</span>}
            onReorderRows={editable ? onReorder : undefined}
            reorderHandleLabel={text.DRAG_HANDLE}
          />
        );
      }}
    </SectionedTableCard>
  );
};
