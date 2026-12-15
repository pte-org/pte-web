"use client";
import { checkItemFormula, type ItemFormulaCheckRequest, type ItemFormulaCheckResponse, listRubricTaskTypes, createRubricVersion, updateRubricVersion, changeRubricVersionStatus, getRubricVersion, getRubricVersionDiff, getRubricActivations,
  type RubricVersionResponse, type RubricWriteRequest, type RubricStatusRequest, type RubricDiffResponse, type RubricActivationAuditResponse } from "@pte/api-client";
import { useQueries, useQuery, useMutation, useQueryClient, type UseQueryResult, type UseMutationResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { SCORING_RUBRIC_QUERY_KEYS } from "./constants";
import { parametersFromRubrics } from "./versionEditing";

export function useRubricVersion(id: string): UseQueryResult<RubricVersionResponse> {
  return useQuery({ queryKey: [...SCORING_RUBRIC_QUERY_KEYS.all, "version", id], queryFn: () => getRubricVersion(apiClient, id) });
}
export function useVersionDiff(id: string, enabled: boolean): UseQueryResult<RubricDiffResponse> {
  return useQuery({ queryKey: [...SCORING_RUBRIC_QUERY_KEYS.all, "diff", id], queryFn: () => getRubricVersionDiff(apiClient, id), enabled });
}
export function useRubricActivationHistory(id: string): UseQueryResult<RubricActivationAuditResponse[]> {
  return useQuery({ queryKey: [...SCORING_RUBRIC_QUERY_KEYS.all, "activations", id], queryFn: () => getRubricActivations(apiClient, id) });
}
export function useCreateRubricVersion(): UseMutationResult<RubricVersionResponse, Error, RubricWriteRequest> {
  const query = useQueryClient();
  return useMutation({ mutationFn: (body) => createRubricVersion(apiClient, body), onSuccess: async () => {
    await query.invalidateQueries({ queryKey: SCORING_RUBRIC_QUERY_KEYS.all });
  } });
}
export function useUpdateRubricVersion(id: string): UseMutationResult<RubricVersionResponse, Error, RubricWriteRequest> {
  const query = useQueryClient();
  return useMutation({ mutationFn: (body) => updateRubricVersion(apiClient, id, body), onSuccess: async () => {
    await query.invalidateQueries({ queryKey: SCORING_RUBRIC_QUERY_KEYS.all });
  } });
}
/** A status change on any version of the list, e.g. discarding a draft from its row. */
export function useRubricVersionStatusById(): UseMutationResult<RubricVersionResponse, Error, { id: string; request: RubricStatusRequest }> {
  const query = useQueryClient();
  return useMutation({ mutationFn: ({ id, request }) => changeRubricVersionStatus(apiClient, id, request), onSuccess: async () => {
    await query.invalidateQueries({ queryKey: SCORING_RUBRIC_QUERY_KEYS.all });
  } });
}

export function useRubricVersionStatus(id: string): UseMutationResult<RubricVersionResponse, Error, RubricStatusRequest> {
  const query = useQueryClient();
  return useMutation({ mutationFn: (body) => changeRubricVersionStatus(apiClient, id, body), onSuccess: async () => {
    await query.invalidateQueries({ queryKey: SCORING_RUBRIC_QUERY_KEYS.all });
  }, onError: async () => {
    await query.invalidateQueries({ queryKey: [...SCORING_RUBRIC_QUERY_KEYS.all, "diff", id] });
  } });
}

/** One formula check per request; the same request always gets the same answer, so it is asked once. */
export function useItemFormulaCheckQueries(
  requests: readonly ItemFormulaCheckRequest[],
): UseQueryResult<ItemFormulaCheckResponse>[] {
  return useQueries({
    queries: requests.map((request) => ({
      queryKey: [...SCORING_RUBRIC_QUERY_KEYS.all, "itemFormula", request],
      queryFn: () => checkItemFormula(apiClient, request),
      staleTime: Infinity,
      retry: false,
    })),
  });
}

/** A new draft that starts from the numbers of the given version, active or past. */
export function useCloneRubricVersion(): UseMutationResult<RubricVersionResponse, Error, string> {
  const query = useQueryClient();
  return useMutation({
    mutationFn: async (sourceVersionId) => createRubricVersion(apiClient, {
      parameters: parametersFromRubrics(await listRubricTaskTypes(apiClient, sourceVersionId)),
    }),
    onSuccess: async () => {
      await query.invalidateQueries({ queryKey: SCORING_RUBRIC_QUERY_KEYS.all });
    },
  });
}
