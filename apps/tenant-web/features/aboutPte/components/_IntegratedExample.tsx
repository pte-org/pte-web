import type { ReactElement } from "react";
import type { AboutPteCopy } from "../constants/aboutPteCopy.en";
import { SIM_TASKS, TASK_NAMES } from "../constants/miniExam";
import { contributingSkills } from "../constants/scoringWeights";
import { filledBody, formatNumber, type ScoredResult } from "../utils/scoringEngine";

interface IntegratedExampleProps {
  result: ScoredResult;
  copy: AboutPteCopy;
}

const EXAMPLE_TASK = "WRITE_FROM_DICTATION";

/** One sentence that walks through a single integrated question type for the selected student. */
export const IntegratedExample = ({ result, copy }: IntegratedExampleProps): ReactElement | null => {
  const task = SIM_TASKS.find((candidate) => candidate.key === EXAMPLE_TASK);
  if (!task) return null;
  const text = copy.simulation;
  const average = result.taskAverages[task.key] ?? 0;
  const parts = contributingSkills(task).flatMap((skill) => {
    const sum = result.skills[skill].sums[0];
    const found = sum?.values.find((value) => value.taskType === task.key);
    return sum && found
      ? [`${formatNumber(found.value)} ${text.to} ${copy.skills[skill]} (${filledBody(sum.expression, found.weight, found.average)})`]
      : [];
  });
  if (parts.length === 0) return null;
  return (
    <p className="rounded-lg border border-action/30 bg-action/5 p-3 text-sm text-slate-700">
      <strong className="mr-1">{`${text.example}:`}</strong>
      {text.exampleText(TASK_NAMES[task.key], formatNumber(average), parts.join(text.and))}
    </p>
  );
};
