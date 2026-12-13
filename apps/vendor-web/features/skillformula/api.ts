"use client";

import {
  changeSkillFormulaStatus,
  createSkillFormulaDraft,
  discardSkillFormulaDraft,
  getSkillFormulaVersion,
  listSkillFormulaVersions,
  previewSkillFormula,
  updateSkillFormulaDraft,
  type FormulaCreateRequest,
  type FormulaPreviewRequest,
  type FormulaPreviewResponse,
  type FormulaStatusRequest,
  type FormulaUpdateRequest,
  type SkillFormulaVersionResponse,
} from "@pte/api-client";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { SKILL_FORMULA_QUERY_KEYS } from "./constants";

export function useSkillFormulaVersions(): UseQueryResult<SkillFormulaVersionResponse[]> {
  return useQuery({
    queryKey: SKILL_FORMULA_QUERY_KEYS.versions(),
    queryFn: () => listSkillFormulaVersions(apiClient),
  });
}

export function useSkillFormulaVersion(id: string): UseQueryResult<SkillFormulaVersionResponse> {
  return useQuery({
    queryKey: SKILL_FORMULA_QUERY_KEYS.version(id),
    queryFn: () => getSkillFormulaVersion(apiClient, id),
  });
}

/** The server's verdict on blocks that are not saved yet; the last answer stays while the next one loads. */
export function useFormulaPreview(request: FormulaPreviewRequest): UseQueryResult<FormulaPreviewResponse> {
  return useQuery({
    queryKey: SKILL_FORMULA_QUERY_KEYS.preview(JSON.stringify(request)),
    queryFn: () => previewSkillFormula(apiClient, request),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
  });
}

/** Every write reloads the formula queries, whether it succeeded or lost a race. */
function useFormulaMutation<Result, Variables>(
  run: (variables: Variables) => Promise<Result>,
): UseMutationResult<Result, Error, Variables> {
  const query = useQueryClient();
  return useMutation({
    mutationFn: run,
    onSettled: () => query.invalidateQueries({ queryKey: SKILL_FORMULA_QUERY_KEYS.all }),
  });
}

export const useCreateSkillFormula = (): UseMutationResult<SkillFormulaVersionResponse, Error, FormulaCreateRequest> =>
  useFormulaMutation((request) => createSkillFormulaDraft(apiClient, request));

export const useUpdateSkillFormula = (): UseMutationResult<
  SkillFormulaVersionResponse,
  Error,
  { id: string; request: FormulaUpdateRequest }
> => useFormulaMutation(({ id, request }) => updateSkillFormulaDraft(apiClient, id, request));

export const useSkillFormulaStatus = (): UseMutationResult<
  SkillFormulaVersionResponse,
  Error,
  { id: string; request: FormulaStatusRequest }
> => useFormulaMutation(({ id, request }) => changeSkillFormulaStatus(apiClient, id, request));

/** Only the list is reloaded: asking again for the discarded version would answer "not found" and hold up leaving. */
export function useDiscardSkillFormula(): UseMutationResult<void, Error, string> {
  const query = useQueryClient();
  return useMutation({
    mutationFn: (id) => discardSkillFormulaDraft(apiClient, id),
    onSettled: () => query.invalidateQueries({ queryKey: SKILL_FORMULA_QUERY_KEYS.versions() }),
  });
}
