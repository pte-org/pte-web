import type { ReactElement } from "react";
import { Badge } from "@pte/ui";
import type { AboutPteCopy } from "../constants/aboutPteCopy.en";
import { SKILL_TONES } from "../constants/aboutPteLayout";
import { SIM_TASKS, TASK_NAMES } from "../constants/miniExam";
import { contributingSkills, SKILLS, type SkillKey } from "../constants/scoringWeights";
import { formatNumber, readableExpression, type ScoredResult } from "../utils/scoringEngine";

interface SkillMatrixProps {
  result: ScoredResult;
  showOverall: boolean;
  copy: AboutPteCopy;
}

const CELL = "px-2 py-1.5 text-right tabular-nums";

/** The task type's value in the skill's first Σ; null when the formula has none. */
const partOf = (result: ScoredResult, skill: SkillKey, taskKey: string): number | null =>
  result.skills[skill].sums[0]?.values.find((value) => value.taskType === taskKey)?.value ?? null;

/**
 * Question type × skill: each cell is the question type's part of the formula's first sum, with its weight; the last
 * rows give every sum of the formula and the score it leads to. All numbers are the server's.
 */
export const SkillMatrix = ({ result, showOverall, copy }: SkillMatrixProps): ReactElement => {
  const text = copy.simulation;
  const sums = SKILLS.map((skill) => result.skills[skill].sums).find((list) => list.length > 0) ?? [];
  return (
    <div className="space-y-2">
      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full text-xs sm:text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="px-2 py-2 text-left font-medium">{text.task}</th>
              <th className={`${CELL} font-medium`}>{text.average}</th>
              {SKILLS.map((skill) => (
                <th key={skill} className={`${CELL} font-semibold ${SKILL_TONES[skill].text}`}>{copy.skills[skill]}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SIM_TASKS.map((task) => (
              <tr key={task.key} className="border-t border-slate-100">
                <td className="px-2 py-1.5 text-slate-800">
                  {TASK_NAMES[task.key]}
                  {contributingSkills(task).length > 1 && (
                    <span className="ml-1 inline-block align-middle">
                      <Badge variant="info">{text.integrated}</Badge>
                    </span>
                  )}
                </td>
                <td className={`${CELL} font-semibold`}>{formatNumber(result.taskAverages[task.key] ?? 0)}</td>
                {SKILLS.map((skill) => {
                  const part = partOf(result, skill, task.key);
                  return (
                    <td key={skill} className={CELL}>
                      {task[skill] > 0 && (
                        <>
                          {part !== null && <span className={`font-semibold ${SKILL_TONES[skill].text}`}>{`+${formatNumber(part)}`}</span>}
                          <span className="ml-1 text-slate-400">{`(${text.weight} ${formatNumber(task[skill])})`}</span>
                        </>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
          <tfoot className="border-t-2 border-slate-300 bg-slate-50">
            {sums.map((sum, index) => (
              <tr key={`${index}:${sum.expression}`} className="font-medium">
                <td colSpan={2} className="px-2 py-1.5 font-mono text-slate-700">{`Σ(${readableExpression(sum.expression)})`}</td>
                {SKILLS.map((skill) => (
                  <td key={skill} className={`${CELL} ${SKILL_TONES[skill].text}`}>
                    {formatNumber(result.skills[skill].sums[index]?.total ?? null)}
                  </td>
                ))}
              </tr>
            ))}
            <tr className="text-base font-bold">
              <td colSpan={2} className="px-2 py-1.5 text-slate-700">{text.score}</td>
              {SKILLS.map((skill) => (
                <td key={skill} className={`${CELL} ${SKILL_TONES[skill].text}`}>{result.skills[skill].score ?? "—"}</td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>
      {showOverall && (
        <p className="text-sm font-semibold text-action">{text.overallMean(String(result.overall.score ?? "—"))}</p>
      )}
    </div>
  );
};
