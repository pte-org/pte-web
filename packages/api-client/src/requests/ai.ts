import type { ApiClient } from "../client/client";
import type {
  AiFeature,
  AiFeatureBindingRequest,
  AiTextBackupRequest,
  AiFeatureBindingResponse,
  AiKeyRevealRequest,
  AiKeyRevealResponse,
  AiModelListResponse,
  AiProbeResponse,
  AiProviderRequest,
  AiProviderResponse,
  AiProviderTestRequest,
  AiStatusResponse,
  GenerationStatsResponse,
  PromptCatalogResponse,
  PromptCategory,
  PromptDocument,
  PromptStatusRequest,
  PromptTestResponse,
  PromptVersionResponse,
  PromptProposalRequest,
  PromptProposalStatus,
  PromptWorkspaceResponse,
} from "../types/ai";

export const AI_ADMIN_ENDPOINTS = {
  status: "/api/v1/ai/status",
  providers: "/api/v1/ai/providers",
  provider: (id: string) => `/api/v1/ai/providers/${encodeURIComponent(id)}`,
  providerTest: "/api/v1/ai/providers/test",
  providerModels: (id: string) => `/api/v1/ai/providers/${encodeURIComponent(id)}/models`,
  providerKeyReveal: (id: string) => `/api/v1/ai/providers/${encodeURIComponent(id)}/key/reveal`,
  features: "/api/v1/ai/features",
  feature: (feature: string) => `/api/v1/ai/features/${encodeURIComponent(feature)}`,
  textBackup: "/api/v1/ai/features/text-backup",
  prompts: "/api/v1/ai/prompts",
  generationStats: "/api/v1/ai/question-generation/stats",
  promptProposals: "/api/v1/ai/prompt-proposals",
  promptWorkspace: (category: string, key: string) =>
    `/api/v1/ai/prompts/${encodeURIComponent(category)}/${encodeURIComponent(key)}/workspace`,
  promptProposal: (category: string, key: string) =>
    `/api/v1/ai/prompts/${encodeURIComponent(category)}/${encodeURIComponent(key)}/proposal`,
  promptVersion: (publicId: string) => `/api/v1/ai/prompt-versions/${encodeURIComponent(publicId)}`,
  promptVersionTest: (publicId: string) => `/api/v1/ai/prompt-versions/${encodeURIComponent(publicId)}/test`,
  promptVersionStatus: (publicId: string) => `/api/v1/ai/prompt-versions/${encodeURIComponent(publicId)}/status`,
} as const;

export function getAiStatus(client: ApiClient): Promise<AiStatusResponse> {
  return client.request<AiStatusResponse>(AI_ADMIN_ENDPOINTS.status);
}

export function getPromptCatalog(client: ApiClient): Promise<PromptCatalogResponse> {
  return client.request<PromptCatalogResponse>(AI_ADMIN_ENDPOINTS.prompts);
}

export function getPromptDocument(client: ApiClient, category: PromptCategory, key: string): Promise<PromptDocument> {
  return client.request<PromptDocument>(
    `${AI_ADMIN_ENDPOINTS.prompts}/${encodeURIComponent(category)}/${encodeURIComponent(key)}`,
  );
}

/** Figures for the jobs created from `range.from` to `range.to` (yyyy-MM-dd, both included), or the last 30 days. */
export function getGenerationStats(
  client: ApiClient,
  range?: { from: string; to: string },
): Promise<GenerationStatsResponse> {
  const query = range === undefined ? "" : `?from=${range.from}&to=${range.to}`;
  return client.request<GenerationStatsResponse>(`${AI_ADMIN_ENDPOINTS.generationStats}${query}`);
}

/** The open proposal of every prompt that has one: what the prompt list shows as each prompt's status. */
export function listPromptProposals(client: ApiClient): Promise<PromptProposalStatus[]> {
  return client.request<PromptProposalStatus[]>(AI_ADMIN_ENDPOINTS.promptProposals);
}

export function getPromptWorkspace(client: ApiClient, category: PromptCategory, key: string): Promise<PromptWorkspaceResponse> {
  return client.request<PromptWorkspaceResponse>(AI_ADMIN_ENDPOINTS.promptWorkspace(category, key));
}

export function savePromptProposal(
  client: ApiClient,
  category: PromptCategory,
  key: string,
  body: PromptProposalRequest,
): Promise<PromptVersionResponse> {
  return client.request<PromptVersionResponse>(AI_ADMIN_ENDPOINTS.promptProposal(category, key), { method: "PUT", body });
}

export function getPromptVersion(client: ApiClient, publicId: string): Promise<PromptVersionResponse> {
  return client.request<PromptVersionResponse>(AI_ADMIN_ENDPOINTS.promptVersion(publicId));
}

export function testPromptVersion(client: ApiClient, publicId: string): Promise<PromptTestResponse> {
  return client.request<PromptTestResponse>(AI_ADMIN_ENDPOINTS.promptVersionTest(publicId), { method: "POST" });
}

export function changePromptVersionStatus(
  client: ApiClient,
  publicId: string,
  body: PromptStatusRequest,
): Promise<PromptVersionResponse> {
  return client.request<PromptVersionResponse>(AI_ADMIN_ENDPOINTS.promptVersionStatus(publicId), { method: "PATCH", body });
}

export function listAiProviders(client: ApiClient): Promise<AiProviderResponse[]> {
  return client.request<AiProviderResponse[]>(AI_ADMIN_ENDPOINTS.providers);
}

export function createAiProvider(client: ApiClient, body: AiProviderRequest): Promise<AiProviderResponse> {
  return client.request<AiProviderResponse>(AI_ADMIN_ENDPOINTS.providers, { method: "POST", body });
}

export function updateAiProvider(client: ApiClient, id: string, body: AiProviderRequest): Promise<AiProviderResponse> {
  return client.request<AiProviderResponse>(AI_ADMIN_ENDPOINTS.provider(id), { method: "PATCH", body });
}

export function deleteAiProvider(client: ApiClient, id: string): Promise<void> {
  return client.request<void>(AI_ADMIN_ENDPOINTS.provider(id), { method: "DELETE" });
}

/** Shows a stored key after the admin's password is checked; the server audits every reveal. */
export function revealAiProviderKey(client: ApiClient, id: string, body: AiKeyRevealRequest): Promise<AiKeyRevealResponse> {
  return client.request<AiKeyRevealResponse>(AI_ADMIN_ENDPOINTS.providerKeyReveal(id), { method: "POST", body });
}

export function testAiProvider(client: ApiClient, body: AiProviderTestRequest): Promise<AiProbeResponse> {
  return client.request<AiProbeResponse>(AI_ADMIN_ENDPOINTS.providerTest, { method: "POST", body });
}

export function listAiProviderModels(client: ApiClient, id: string): Promise<AiModelListResponse> {
  return client.request<AiModelListResponse>(AI_ADMIN_ENDPOINTS.providerModels(id));
}

export function listAiFeatures(client: ApiClient): Promise<AiFeatureBindingResponse[]> {
  return client.request<AiFeatureBindingResponse[]>(AI_ADMIN_ENDPOINTS.features);
}

export function bindAiFeature(
  client: ApiClient,
  feature: AiFeature,
  body: AiFeatureBindingRequest,
): Promise<AiFeatureBindingResponse> {
  return client.request<AiFeatureBindingResponse>(AI_ADMIN_ENDPOINTS.feature(feature), { method: "PUT", body });
}

/** Sets one backup on every bound text feature at once. */
export function applyAiTextBackup(client: ApiClient, body: AiTextBackupRequest): Promise<AiFeatureBindingResponse[]> {
  return client.request<AiFeatureBindingResponse[]>(AI_ADMIN_ENDPOINTS.textBackup, { method: "PUT", body });
}
