"use client";

import {
  applyAiTextBackup,
  bindAiFeature,
  createAiProvider,
  deleteAiProvider,
  listAiFeatures,
  listAiProviderModels,
  listAiProviders,
  listPlatformSettings,
  revealAiProviderKey,
  testAiProvider,
  updateAiProvider,
  updatePlatformSettings,
  type AiFeature,
  type AiFeatureBindingResponse,
  type AiKeyRevealResponse,
  type AiModelListResponse,
  type AiProbeResponse,
  type AiProviderRequest,
  type AiProviderResponse,
  type AiProviderTestRequest,
  type PlatformSettingResponse,
} from "@pte/api-client";
import { useMutation, useQuery, useQueryClient, type UseMutationResult, type UseQueryResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import type { CardSavePlan } from "./hooks/useCardDraft";
import {
  AI_CONFIG_QUERY_KEY, AI_FEATURES_QUERY_KEY, AI_PROVIDERS_QUERY_KEY, AI_SETTINGS_QUERY_KEY, PICTURE_FEATURE, PICTURE_SOURCE,
} from "./aiConfigConstants";

export function useAiProviders(): UseQueryResult<AiProviderResponse[]> {
  return useQuery({ queryKey: AI_PROVIDERS_QUERY_KEY, queryFn: () => listAiProviders(apiClient) });
}

export function useAiFeatures(): UseQueryResult<AiFeatureBindingResponse[]> {
  return useQuery({ queryKey: AI_FEATURES_QUERY_KEY, queryFn: () => listAiFeatures(apiClient) });
}

/** The models a provider lists, loaded only while a picker for it is open. */
export function useAiProviderModels(providerId: string | null): UseQueryResult<AiModelListResponse> {
  return useQuery({
    queryKey: [...AI_PROVIDERS_QUERY_KEY, providerId, "models"],
    queryFn: () => listAiProviderModels(apiClient, providerId ?? ""),
    enabled: providerId !== null,
    staleTime: 60_000,
  });
}

export function usePlatformSettingValues(): UseQueryResult<PlatformSettingResponse[]> {
  return useQuery({ queryKey: AI_SETTINGS_QUERY_KEY, queryFn: () => listPlatformSettings(apiClient) });
}

/** Every write here can change what a feature card shows, so all AI configuration is reloaded afterwards. */
function useRefreshConfig(): () => Promise<void> {
  const queryClient = useQueryClient();
  return () => queryClient.invalidateQueries({ queryKey: AI_CONFIG_QUERY_KEY });
}

export function useSaveAiProvider(): UseMutationResult<AiProviderResponse, Error, { id: string | null; body: AiProviderRequest }> {
  const refresh = useRefreshConfig();
  return useMutation({
    mutationFn: ({ id, body }) => (id === null ? createAiProvider(apiClient, body) : updateAiProvider(apiClient, id, body)),
    onSuccess: refresh,
  });
}

export function useDeleteAiProvider(): UseMutationResult<void, Error, string> {
  const refresh = useRefreshConfig();
  return useMutation({ mutationFn: (id) => deleteAiProvider(apiClient, id), onSuccess: refresh });
}

/** Never cached: the key lives only in the dialog that asked for it. */
export function useRevealAiKey(): UseMutationResult<AiKeyRevealResponse, Error, { id: string; currentPassword: string }> {
  return useMutation({ mutationFn: ({ id, currentPassword }) => revealAiProviderKey(apiClient, id, { currentPassword }) });
}

export function useTestAiProvider(): UseMutationResult<AiProbeResponse, Error, AiProviderTestRequest> {
  return useMutation({ mutationFn: (body) => testAiProvider(apiClient, body) });
}

/**
 * Saves one feature line in a single step: its main and backup when they changed, the backup shared with every text
 * feature when asked, then its settings. The calls run
 * one after another so a failure stops the rest; the page reloads either way, showing what did get saved.
 */
export function useSaveCard(): UseMutationResult<void, Error, CardSavePlan> {
  const refresh = useRefreshConfig();
  return useMutation({
    mutationFn: async ({ feature, binding, textBackup, settings }) => {
      if (binding) await bindAiFeature(apiClient, feature, binding);
      if (textBackup) await applyAiTextBackup(apiClient, textBackup);
      if (settings.length > 0) await updatePlatformSettings(apiClient, { settings });
    },
    onSettled: refresh,
  });
}


/** One feature's result in the connection check; a picture is checked by drawing one, a hearing model by listening. */
export interface ConnectionCheck {
  feature: AiFeature;
  providerName: string | null;
  result: AiProbeResponse | null;
}

/**
 * Sends one short request per configured feature, one after another so a slow provider does not hide the others'
 * results behind a burst of parallel calls. The picture is asked to draw one picture with the question writer's
 * provider, since a picture model cannot answer a chat request; a practice speaking model is asked to listen.
 */
export function useCheckConnections(): UseMutationResult<ConnectionCheck[], Error, readonly AiFeatureBindingResponse[]> {
  return useMutation({
    mutationFn: async (bindings) => {
      const checks: ConnectionCheck[] = [];
      for (const binding of bindings) {
        const picture = binding.feature === PICTURE_FEATURE;
        const owner = picture ? bindings.find((candidate) => candidate.feature === PICTURE_SOURCE) : binding;
        if (!owner?.providerId || (picture && !binding.model)) continue;
        const audio = binding.feature === "PRACTICE_SCORING_AUDIO" && binding.providerKind === "OPENAI_COMPATIBLE";
        const result = await testAiProvider(apiClient, { providerId: owner.providerId, model: binding.model, picture, audio })
          .catch((): AiProbeResponse => ({ ok: false, latencyMs: 0, failureCode: null, servedModel: null }));
        checks.push({ feature: binding.feature, providerName: owner.providerName, result });
      }
      return checks;
    },
  });
}
