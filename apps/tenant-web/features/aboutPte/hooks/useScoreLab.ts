"use client";

import { useMemo, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { LAB_SPECS, startingValues } from "../constants/labItems";
import { contributingSkills, STANDARD_TASK_WEIGHTS, type SkillKey } from "../constants/scoringWeights";
import { labSpecsOf, type ItemRules, type LabSpecs } from "../utils/labRules";
import {
  clampValues, labAverages, labItemScores, labSamples, valuesForTarget, type LabItemScores, type LabValues,
} from "../utils/labScoring";
import { evaluateRequest, type ScoredResult } from "../utils/scoringEngine";
import { scoresQuery, useFormulaScores } from "./useFormulaScores";
import { itemScoresQuery, useItemRules, useItemScores } from "./useItemScores";

export { type LabValues };

export const initialLabValues = (): LabValues =>
  Object.fromEntries(STANDARD_TASK_WEIGHTS.map((task) => [task.key, startingValues(LAB_SPECS[task.key])]));

const extremeValues = (best: boolean, specs: LabSpecs): LabValues =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map((task) => [
      task.key,
      specs[task.key].controls.map((control) => (best === (control.key !== "wrongPicks") ? control.max : 0)),
    ]),
  );

export interface ScoreLab {
  values: LabValues;
  /** The controls with the maxima and gates of the rubric version in force. */
  specs: LabSpecs;
  rules: ItemRules | undefined;
  itemScores: LabItemScores;
  /** The server is still scoring the latest choice. */
  stale: boolean;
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
  const [chosen, setValues] = useState<LabValues>(initialLabValues);
  const [focused, setFocused] = useState<string | null>(null);
  const [activePreset, setActivePreset] = useState<number | null>(null);
  const [activeExtreme, setActiveExtreme] = useState<"best" | "worst" | null>(null);
  const [open, setOpen] = useState<string | null>("DESCRIBE_IMAGE");
  const focusedTask = STANDARD_TASK_WEIGHTS.find((task) => task.key === (focused ?? open));
  const { rules, failed: rulesFailed } = useItemRules();
  const specs = useMemo(() => labSpecsOf(rules), [rules]);
  const values = clampValues(chosen, specs);
  const items = useItemScores(labSamples(values, specs, rules ?? {}));
  const itemScores = labItemScores(values, specs, rules ?? {}, items.scores);
  const averages = labAverages(itemScores);
  const formula = useFormulaScores(STANDARD_TASK_WEIGHTS, [averages ?? {}], averages !== null);
  const client = useQueryClient();
  // Only the latest choice may set the values: a preset is found over several requests.
  const latestChange = useRef(0);
  const overallOf = async (candidate: LabValues): Promise<number | null> => {
    const scored = await client.fetchQuery(itemScoresQuery(labSamples(candidate, specs, rules ?? {})));
    const candidateAverages = labAverages(labItemScores(candidate, specs, rules ?? {}, scored));
    if (!candidateAverages) return null;
    const [result] = await client.fetchQuery(scoresQuery([evaluateRequest(STANDARD_TASK_WEIGHTS, candidateAverages)]));
    return result.overall.score;
  };
  return {
    values,
    specs,
    rules,
    itemScores,
    stale: items.stale,
    result: formula.results[0],
    failed: rulesFailed || items.failed || formula.failed,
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
      setValues(extremeValues(best, specs));
    },
    applyPreset: (targetScore) => {
      // The level for a target cannot be searched before the rules say what there is to score.
      if (!rules) return;
      const change = ++latestChange.current;
      setActivePreset(targetScore);
      setActiveExtreme(null);
      valuesForTarget(targetScore, overallOf, specs).then(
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
