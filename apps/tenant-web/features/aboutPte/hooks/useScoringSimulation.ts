"use client";

import { useState } from "react";
import {
  INITIAL_ANSWERS,
  SIM_TASKS,
  OUTCOME_CYCLE,
  toItemScores,
  type StudentAnswers,
} from "../constants/miniExam";
import { taskAverages, type ScoredResult } from "../utils/scoringEngine";
import { useFormulaScores } from "./useFormulaScores";

export const LAST_STAGE = 3;

export interface ScoringSimulation {
  answers: readonly StudentAnswers[];
  results: ScoredResult[];
  /** The server could not be asked for scores. */
  failed: boolean;
  stage: number;
  selected: number;
  toggle: (student: number, taskKey: string, item: number) => void;
  select: (student: number) => void;
  setStage: (stage: number) => void;
  reset: () => void;
}

/** Stage 0 = answers; 1 = question-type averages; 2 = skill scores; 3 = overall. */
export const useScoringSimulation = (): ScoringSimulation => {
  const [answers, setAnswers] = useState<readonly StudentAnswers[]>(INITIAL_ANSWERS);
  const [stage, setStageState] = useState(0);
  const [selected, setSelected] = useState(0);
  const { results, failed } = useFormulaScores(
    SIM_TASKS, answers.map((studentAnswers) => taskAverages(toItemScores(studentAnswers))),
  );

  const toggle = (student: number, taskKey: string, item: number): void =>
    setAnswers((current) =>
      current.map((studentAnswers, index) =>
        index !== student
          ? studentAnswers
          : {
              ...studentAnswers,
              [taskKey]: studentAnswers[taskKey].map((outcome, position) =>
                position === item ? OUTCOME_CYCLE[outcome] : outcome,
              ),
            },
      ),
    );

  return {
    answers,
    results,
    failed,
    stage,
    selected,
    toggle,
    select: setSelected,
    setStage: (next) => setStageState(Math.min(LAST_STAGE, Math.max(0, next))),
    reset: () => setAnswers(INITIAL_ANSWERS),
  };
};
