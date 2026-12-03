"use client";

import {
  simulateScore,
  simulateSkillScores,
  type RubricSimulationRequest,
  type RubricSimulationResponse,
  type ScoreSimulationRequest,
  type ScoreSimulationResponse,
} from "@pte/api-client";
import { useMutation, type UseMutationResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";

export function useSimulateScore(): UseMutationResult<RubricSimulationResponse, Error, RubricSimulationRequest> {
  return useMutation({ mutationFn: (request) => simulateScore(apiClient, request) });
}

export function useSimulateSkillScores(): UseMutationResult<ScoreSimulationResponse, Error, ScoreSimulationRequest> {
  return useMutation({ mutationFn: (request) => simulateSkillScores(apiClient, request) });
}
