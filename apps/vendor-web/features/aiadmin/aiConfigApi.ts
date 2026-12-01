"use client";

import {
  bindAiBackup,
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
  AI_CONFIG_QUERY_KEY, AI_FEATURES_QUERY_KEY, AI_PROVIDERS_QUERY_KEY, AI_SETTINGS_QUERY_KEY, MODEL_ONLY_OF,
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
 * Saves one card in a single step: its changed slots, the backup when it changed, then its settings. The calls run
 * one after another so a failure stops the rest; the page reloads either way, showing what did get saved.
 */
export function useSaveCard(): UseMutationResult<void, Error, CardSavePlan> {
  const refresh = useRefreshConfig();
  return useMutation({
    mutationFn: async ({ features, backup, settings }) => {
      for (const { feature, providerId, model } of features) {
        await bindAiFeature(apiClient, feature, { providerId, model });
      }
      if (backup) await bindAiBackup(apiClient, backup);
      if (settings.length > 0) await updatePlatformSettings(apiClient, { settings });
    },
    onSettled: refresh,
  });
}

/** One feature's result in the connection check; a picture slot is checked by drawing one picture. */
export interface ConnectionCheck {
  feature: AiFeature;
  providerName: string | null;
  result: AiProbeResponse | null;
}

/**
 * Sends one short request per configured feature, one after another so a slow provider does not hide the others'
 * results behind a burst of parallel calls. A picture slot is asked to draw one picture with the provider of the slot
 * it draws with, since a picture model cannot answer a chat request.
 */
export function useCheckConnections(): UseMutationResult<ConnectionCheck[], Error, readonly AiFeatureBindingResponse[]> {
  return useMutation({
    mutationFn: async (bindings) => {
      const checks: ConnectionCheck[] = [];
      for (const binding of bindings) {
        const source = MODEL_ONLY_OF[binding.feature];
        const owner = source ? bindings.find((candidate) => candidate.feature === source) : binding;
        if (!owner?.providerId || (source && !binding.model)) continue;
        const result = await testAiProvider(apiClient, {
          providerId: owner.providerId, model: binding.model, picture: source !== undefined,
        })
          .catch((): AiProbeResponse => ({ ok: false, latencyMs: 0, failureCode: null, servedModel: null }));
        checks.push({ feature: binding.feature, providerName: owner.providerName, result });
      }
      return checks;
    },
  });
}
