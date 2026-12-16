"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  evaluateActiveSkillFormula,
  getActiveSkillFormula,
  type ActiveSkillFormulaResponse,
  type FormulaEvaluateRequest,
  type FormulaEvaluateResponse,
} from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { INITIAL_ANSWERS, SIM_TASKS, toItemScores } from "../constants/miniExam";
import type { TaskWeight } from "../constants/scoringWeights";
import { evaluateRequest, scoredResult, taskAverages, type Averages, type ScoredResult } from "../utils/scoringEngine";

/** An activation shows up on this public page within this time. */
const FRESH_FOR_MS = 5 * 60 * 1000;
const KEY = "about-pte-formula";

export const scoresQuery = (requests: readonly FormulaEvaluateRequest[]): {
  queryKey: string[];
  queryFn: () => Promise<FormulaEvaluateResponse[]>;
  staleTime: number;
} => ({
  queryKey: [KEY, "scores", JSON.stringify(requests)],
  queryFn: () => Promise.all(requests.map((request) => evaluateActiveSkillFormula(apiClient, request))),
  staleTime: FRESH_FOR_MS,
});

export interface FormulaScores {
  results: ScoredResult[];
  failed: boolean;
}

/**
 * The server's scores of several sets of averages; the last answer stays on screen while the next one loads.
 * `ready` is false while the averages are not all known yet.
 */
export function useFormulaScores(
  tasks: readonly TaskWeight[], averages: readonly Averages[], ready = true,
): FormulaScores {
  const query = useQuery({
    ...scoresQuery(averages.map((entry) => evaluateRequest(tasks, entry))),
    enabled: ready,
    placeholderData: keepPreviousData,
  });
  return { results: averages.map((entry, index) => scoredResult(entry, query.data?.[index])), failed: query.isError };
}

/** Student B of the step-by-step simulation: the scores shown as the page's sample report. */
export function useSampleResult(): ScoredResult {
  return useFormulaScores(SIM_TASKS, [taskAverages(toItemScores(INITIAL_ANSWERS[1]))]).results[0];
}

export function useActiveFormula(): ActiveSkillFormulaResponse | undefined {
  return useQuery({
    queryKey: [KEY, "active"],
    queryFn: () => getActiveSkillFormula(apiClient),
    staleTime: FRESH_FOR_MS,
  }).data;
}
