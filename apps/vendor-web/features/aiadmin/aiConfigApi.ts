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
  type AiBackupRequest,
  type AiFeature,
  type AiFeatureBindingRequest,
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
import { AI_CONFIG_QUERY_KEY, AI_FEATURES_QUERY_KEY, AI_PROVIDERS_QUERY_KEY, AI_SETTINGS_QUERY_KEY } from "./aiConfigConstants";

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

export function useBindAiFeature(): UseMutationResult<
  AiFeatureBindingResponse,
  Error,
  { feature: AiFeature; body: AiFeatureBindingRequest }
> {
  const refresh = useRefreshConfig();
  return useMutation({ mutationFn: ({ feature, body }) => bindAiFeature(apiClient, feature, body), onSuccess: refresh });
}

export function useBindAiBackup(): UseMutationResult<AiFeatureBindingResponse[], Error, AiBackupRequest> {
  const refresh = useRefreshConfig();
  return useMutation({ mutationFn: (body) => bindAiBackup(apiClient, body), onSuccess: refresh });
}

export function useSaveAiProvider(): UseMutationResult<AiProviderResponse, Error, { id: string | null; body: AiProviderRequest }> {
  const refresh = useRefreshConfig();
  return useMutation({
    mutationFn: ({ id, body }) => (id === null ? createAiProvider(apiClient, body) : updateAiProvider(apiClient, id, body)),
    onSuccess: refresh,
  });
}

/** Where a choice goes: one feature, or the shared backup with its optional picture model. */
export type ConnectionTarget = { feature: AiFeature } | { backupPictureModel: string | null };

export interface SaveConnectionInput {
  target: ConnectionTarget;
  /** Null clears a practice slot, which then follows the exam configuration. */
  providerId: string | null;
  model: string | null;
}

/** Points a feature, or the shared backup, at a provider and a model. */
export function useSaveConnection(): UseMutationResult<unknown, Error, SaveConnectionInput> {
  const refresh = useRefreshConfig();
  return useMutation({
    mutationFn: ({ target, providerId, model }): Promise<unknown> => ("feature" in target
      ? bindAiFeature(apiClient, target.feature, { providerId, model })
      : bindAiBackup(apiClient, { providerId: providerId ?? "", textModel: model ?? "", pictureModel: target.backupPictureModel })),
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

/** Saves one platform setting shown on this page (the chatbot limit, who hears practice speaking). */
export function useSavePlatformSetting(): UseMutationResult<unknown, Error, { key: string; value: string | number }> {
  const refresh = useRefreshConfig();
  return useMutation({
    mutationFn: ({ key, value }) => updatePlatformSettings(apiClient, { settings: [{ key, value: String(value) }] }),
    onSuccess: refresh,
  });
}
