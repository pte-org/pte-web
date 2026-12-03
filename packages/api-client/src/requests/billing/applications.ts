import type { ApiClient } from "../../client/client";
import type {
  ApplicationQuestion,
  ApplicationQuestionDirection,
  ApplicationQuestionRequest,
  PublicApplicationQuestion,
  RejectApplicationRequest,
  SubmitApplicationRequest,
  TenantApplicationResponse,
} from "../../types/billing";

export const APPLICATION_ENDPOINTS = {
  applications: "/api/v1/applications",
  detail: (publicId: string) => "/api/v1/applications/" + publicId,
  status: (publicId: string) => "/api/v1/applications/" + publicId + "/status",
  publicQuestions: "/api/v1/applications/questions",
  adminQuestions: "/api/v1/admin/application-questions",
  adminQuestion: (publicId: string) => "/api/v1/admin/application-questions/" + publicId,
  adminQuestionPosition: (publicId: string) =>
    "/api/v1/admin/application-questions/" + publicId + "/position",
} as const;

/** The screening questions the public application form shows, in display order. */
export function listPublicApplicationQuestions(client: ApiClient): Promise<PublicApplicationQuestion[]> {
  return client.request(APPLICATION_ENDPOINTS.publicQuestions);
}

export function listApplicationQuestions(client: ApiClient): Promise<ApplicationQuestion[]> {
  return client.request(APPLICATION_ENDPOINTS.adminQuestions);
}

export function createApplicationQuestion(
  client: ApiClient,
  payload: ApplicationQuestionRequest,
): Promise<ApplicationQuestion> {
  return client.request(APPLICATION_ENDPOINTS.adminQuestions, { method: "POST", body: payload });
}

export function updateApplicationQuestion(
  client: ApiClient,
  publicId: string,
  payload: ApplicationQuestionRequest,
): Promise<ApplicationQuestion> {
  return client.request(APPLICATION_ENDPOINTS.adminQuestion(publicId), { method: "PUT", body: payload });
}

/** Moves one place up or down; resolves with the whole list in its new order. */
export function moveApplicationQuestion(
  client: ApiClient,
  publicId: string,
  direction: ApplicationQuestionDirection,
): Promise<ApplicationQuestion[]> {
  return client.request(APPLICATION_ENDPOINTS.adminQuestionPosition(publicId), {
    method: "PATCH",
    body: { direction },
  });
}

export function deleteApplicationQuestion(client: ApiClient, publicId: string): Promise<void> {
  return client.request(APPLICATION_ENDPOINTS.adminQuestion(publicId), { method: "DELETE" });
}

export function submitApplication(
  client: ApiClient,
  payload: SubmitApplicationRequest,
): Promise<void> {
  return client.request(APPLICATION_ENDPOINTS.applications, { method: "POST", body: payload });
}

export function listApplications(client: ApiClient): Promise<TenantApplicationResponse[]> {
  return client.request(APPLICATION_ENDPOINTS.applications);
}

export function getApplication(
  client: ApiClient,
  publicId: string,
): Promise<TenantApplicationResponse> {
  return client.request(APPLICATION_ENDPOINTS.detail(publicId));
}

export function approveApplication(
  client: ApiClient,
  publicId: string,
): Promise<void> {
  return client.request(APPLICATION_ENDPOINTS.status(publicId), { method: "PATCH", body: { action: "APPROVE" }, });
}

export function rejectApplication(
  client: ApiClient,
  publicId: string,
  payload: RejectApplicationRequest,
): Promise<TenantApplicationResponse> {
  return client.request(APPLICATION_ENDPOINTS.status(publicId), {
    method: "PATCH", body: { action: "REJECT", ...payload },
  });
}
