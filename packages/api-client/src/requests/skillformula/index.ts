import type { ApiClient } from "../../client/client";
import type {
  ActiveSkillFormulaResponse,
  FormulaCreateRequest,
  FormulaEvaluateRequest,
  FormulaEvaluateResponse,
  FormulaPreviewRequest,
  FormulaPreviewResponse,
  FormulaStatusRequest,
  FormulaUpdateRequest,
  SkillFormulaStatus,
  SkillFormulaVersionResponse,
} from "../../types/skillformula";

/** Matches `SkillFormulaVersionController`. Vendor-only: the same academic roles as the scoring rubric. */
const BASE = "/api/v1/skill-score-formulas";

export const SKILL_FORMULA_ENDPOINTS = {
  versions: BASE,
  version: (publicId: string) => `${BASE}/${encodeURIComponent(publicId)}`,
  status: (publicId: string) => `${BASE}/${encodeURIComponent(publicId)}/status`,
  preview: `${BASE}/preview`,
  active: `${BASE}/active`,
  evaluate: `${BASE}/active/evaluate`,
} as const;

/** Public: the client sends no token on these two paths. */
export function getActiveSkillFormula(client: ApiClient): Promise<ActiveSkillFormulaResponse> {
  return client.request<ActiveSkillFormulaResponse>(SKILL_FORMULA_ENDPOINTS.active);
}

export function evaluateActiveSkillFormula(
  client: ApiClient,
  body: FormulaEvaluateRequest,
): Promise<FormulaEvaluateResponse> {
  return client.request<FormulaEvaluateResponse>(SKILL_FORMULA_ENDPOINTS.evaluate, { method: "POST", body });
}

/** Newest version first; `status` keeps only that lifecycle state. */
export function listSkillFormulaVersions(
  client: ApiClient,
  status?: SkillFormulaStatus,
): Promise<SkillFormulaVersionResponse[]> {
  const query = status ? `?status=${status}` : "";
  return client.request<SkillFormulaVersionResponse[]>(`${SKILL_FORMULA_ENDPOINTS.versions}${query}`);
}

export function getSkillFormulaVersion(client: ApiClient, publicId: string): Promise<SkillFormulaVersionResponse> {
  return client.request<SkillFormulaVersionResponse>(SKILL_FORMULA_ENDPOINTS.version(publicId));
}

export function createSkillFormulaDraft(
  client: ApiClient,
  body: FormulaCreateRequest,
): Promise<SkillFormulaVersionResponse> {
  return client.request<SkillFormulaVersionResponse>(SKILL_FORMULA_ENDPOINTS.versions, { method: "POST", body });
}

export function updateSkillFormulaDraft(
  client: ApiClient,
  publicId: string,
  body: FormulaUpdateRequest,
): Promise<SkillFormulaVersionResponse> {
  return client.request<SkillFormulaVersionResponse>(SKILL_FORMULA_ENDPOINTS.version(publicId), { method: "PUT", body });
}

export function discardSkillFormulaDraft(client: ApiClient, publicId: string): Promise<void> {
  return client.request<void>(SKILL_FORMULA_ENDPOINTS.version(publicId), { method: "DELETE" });
}

export function changeSkillFormulaStatus(
  client: ApiClient,
  publicId: string,
  body: FormulaStatusRequest,
): Promise<SkillFormulaVersionResponse> {
  return client.request<SkillFormulaVersionResponse>(SKILL_FORMULA_ENDPOINTS.status(publicId), { method: "PATCH", body });
}

/** Checks blocks without saving them: the errors, the formula as text and its scale. */
export function previewSkillFormula(client: ApiClient, body: FormulaPreviewRequest): Promise<FormulaPreviewResponse> {
  return client.request<FormulaPreviewResponse>(SKILL_FORMULA_ENDPOINTS.preview, { method: "POST", body });
}
