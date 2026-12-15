"use client";
import type { ReactElement } from "react";
import { Select } from "@pte/ui";
import type { TaskTypeRubricResponse } from "@pte/api-client";
import { useTaskTypeName } from "../hooks/useTaskTypeName";
import { useScoringRubricText } from "../hooks/useScoringRubricText";

interface TaskSelectorProps {
  rubrics: readonly TaskTypeRubricResponse[];
  value: string;
  label: string;
  onChange: (taskType: string) => void;
}

/** Which task type a tab is showing; only those scored by traits have something to edit. */
export const TaskSelector = ({ rubrics, value, label, onChange }: TaskSelectorProps): ReactElement => {
  const taskName = useTaskTypeName();
  const { codeLabel } = useScoringRubricText();
  return <Select size="sm" className="w-64 max-w-full" aria-label={label} value={value}
    options={rubrics.filter((entry) => entry.traits.length > 0).map((entry) => ({ value: entry.taskType,
      label: `${entry.skills[0] ? `${codeLabel("skill", entry.skills[0])} · ` : ""}${taskName(entry.taskType)}` }))}
    onChange={(event) => onChange(event.target.value)} />;
};
