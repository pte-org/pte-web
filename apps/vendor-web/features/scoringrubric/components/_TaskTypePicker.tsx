"use client";
import type { ReactElement } from "react";
import { Select, Tabs, type TabTone } from "@pte/ui";
import type { TaskTypeRubricResponse } from "@pte/api-client";
import { useTaskTypeName } from "../hooks/useTaskTypeName";
import { useTaskTypeSection } from "../hooks/useTaskTypeSection";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import { RUBRIC_PICKER_SKILLS, skillOf } from "../taskTypePicker";
import type { RubricEditText } from "../versionTypes";

interface TaskTypePickerProps {
  rubrics: readonly TaskTypeRubricResponse[];
  selected: string;
  /** Task types whose numbers differ from the active version, marked so the reviewer sees where the draft moved. */
  edited: ReadonlySet<string>;
  text: RubricEditText;
  onSelect: (taskType: string) => void;
}

const EDITED_MARK = "●";

/** The same colour each skill has in the rubric list's skill filter. */
const SKILL_TONE: Record<(typeof RUBRIC_PICKER_SKILLS)[number], TabTone> = {
  SPEAKING: "sky", WRITING: "mint", READING: "cream", LISTENING: "blush",
};

/** Skill tabs, with the chosen skill's task types in a dropdown beside them. */
export const TaskTypePicker = ({ rubrics, selected, edited, text: T, onSelect }: TaskTypePickerProps): ReactElement => {
  const taskName = useTaskTypeName();
  const { codeLabel } = useScoringRubricText();
  const sectionOf = useTaskTypeSection();
  const skill = skillOf(rubrics, selected, sectionOf);
  const inSkill = (target: string): TaskTypeRubricResponse[] =>
    rubrics.filter((rubric) => skillOf(rubrics, rubric.taskType, sectionOf) === target);
  const skills = RUBRIC_PICKER_SKILLS.filter((code) => inSkill(code).length > 0);

  return <div className="mb-5 space-y-2">
    <div className="flex flex-wrap items-center gap-3">
      <Tabs variant="minimal" ariaLabel={T.pickerSkill} value={skill}
        items={skills.map((code) => ({ id: code, label: codeLabel("skill", code), tone: SKILL_TONE[code], count: inSkill(code).length }))}
        onChange={(next) => { const first = inSkill(next)[0]; if (first) onSelect(first.taskType); }} />
      <Select size="sm" className="w-72 max-w-full" aria-label={T.task} value={selected}
        options={inSkill(skill).map((rubric) => ({ value: rubric.taskType,
          label: edited.has(rubric.taskType) ? `${taskName(rubric.taskType)} ${EDITED_MARK}` : taskName(rubric.taskType) }))}
        onChange={(event) => onSelect(event.target.value)} />
    </div>
    {edited.size > 0 && <p className="text-xs text-[var(--ink-secondary)]">{T.pickerEditedHint.replace("{mark}", EDITED_MARK)}</p>}
  </div>;
};
