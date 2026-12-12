"use client";

import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LAB_SPECS, startingValues } from "../constants/labItems";
import { contributingSkills, STANDARD_TASK_WEIGHTS, type SkillKey } from "../constants/scoringWeights";
import { labAverages, labItemScores, valuesForTarget, type LabValues } from "../utils/labScoring";
import { evaluateRequest, type ScoredResult } from "../utils/scoringEngine";
import { scoresQuery, useFormulaScores } from "./useFormulaScores";

export { labItemScores, type LabValues };

export const initialLabValues = (): LabValues =>
  Object.fromEntries(STANDARD_TASK_WEIGHTS.map((task) => [task.key, startingValues(LAB_SPECS[task.key])]));

const extremeValues = (best: boolean): LabValues =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map((task) => [
      task.key,
      LAB_SPECS[task.key].controls.map((control) => (best === (control.key !== "wrongPicks") ? control.max : 0)),
    ]),
  );

export interface ScoreLab {
  values: LabValues;
  itemScores: Record<string, number>;
  result: ScoredResult;
  /** The server could not be asked for scores. */
  failed: boolean;
  focused: string | null;
  open: string | null;
  highlighted: ReadonlySet<SkillKey>;
  /** The target score of the preset in use; null once any control has been changed by hand. */
  activePreset: number | null;
  /** Which extreme the "best / worst answers" buttons last set; null once any control has been changed by hand. */
  activeExtreme: "best" | "worst" | null;
  setValue: (taskKey: string, index: number, value: number) => void;
  setAll: (best: boolean) => void;
  applyPreset: (targetScore: number) => void;
  reset: () => void;
  focus: (taskKey: string | null) => void;
  toggle: (taskKey: string) => void;
}

export const useScoreLab = (): ScoreLab => {
  const [values, setValues] = useState<LabValues>(initialLabValues);
  const [focused, setFocused] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<number | null>(null);
  const [activeExtreme, setActiveExtreme] = useState<"best" | "worst" | null>(null);
  const [open, setOpen] = useState<string | null>("DESCRIBE_IMAGE");
  const focusedTask = STANDARD_TASK_WEIGHTS.find((task) => task.key === (focused ?? open));
  const { results, failed } = useFormulaScores(STANDARD_TASK_WEIGHTS, [labAverages(values)]);
  const client = useQueryClient();
  // Only the latest choice may set the values: a preset is found over several requests.
  const latestChange = useRef(0);
  const overallOf = async (candidate: LabValues): Promise<number | null> => {
    const [scored] = await client.fetchQuery(scoresQuery([evaluateRequest(STANDARD_TASK_WEIGHTS, labAverages(candidate))]));
    return scored.overall.score;
  };
  return {
    values,
    itemScores: labItemScores(values),
    result: results[0],
    failed,
    focused,
    open,
    highlighted: new Set(focusedTask ? contributingSkills(focusedTask) : []),
    activePreset,
    activeExtreme,
    setValue: (taskKey, index, value) => {
      latestChange.current += 1;
      setActivePreset(null);
      setActiveExtreme(null);
      setValues((current) => ({
        ...current,
        [taskKey]: current[taskKey].map((old, position) => (position === index ? value : old)),
      }));
    },
    setAll: (best) => {
      latestChange.current += 1;
      setActivePreset(null);
      setActiveExtreme(best ? "best" : "worst");
      setValues(extremeValues(best));
    },
    applyPreset: (targetScore) => {
      const change = ++latestChange.current;
      setActivePreset(targetScore);
      setActiveExtreme(null);
      valuesForTarget(targetScore, overallOf).then(
        (found) => { if (change === latestChange.current) setValues(found); },
        () => { if (change === latestChange.current) setActivePreset(null); },
      );
    },
    reset: () => {
      latestChange.current += 1;
      setActivePreset(null);
      setActiveExtreme(null);
      setValues(initialLabValues());
    },
    focus: setFocused,
    toggle: (taskKey) => setOpen((current) => (current === taskKey ? null : taskKey)),
  };
};
