import { DEFAULT_PAGE_SIZE, type ApiClient } from "../../client/client";
import type {
  AnswerListResponse,
  AnswerReviewDetailResponse,
  AttemptReviewItemResponse,
  ScoringAnswerResponse,
  SubmitTeacherScoreRequest,
} from "../../types/scoring";

export const SCORING_ANSWER_ENDPOINTS = {
  answers: "/api/v1/answers",
  attempts: (sessionPublicId: string) =>
    `/api/v1/scoring/sessions/${encodeURIComponent(sessionPublicId)}/attempts`,
  answer: (publicId: string) => `/api/v1/answers/${publicId}`,
  teacherScore: (publicId: string) => `/api/v1/answers/${publicId}/teacher-score`,
} as const;

export interface ListAnswersParams {
  sessionPublicId?: string;
  attemptPublicId?: string;
  status?: string;
  search?: string;
  /** Keeps the answers that count towards this skill score; only with attemptPublicId. */
  skill?: string;
  page?: number;
  size?: number;
}

export function listAnswers(
  client: ApiClient,
  params: ListAnswersParams = {},
): Promise<AnswerListResponse> {
  const query = new URLSearchParams();
  if (params.sessionPublicId) query.set("sessionPublicId", params.sessionPublicId);
  if (params.attemptPublicId) query.set("attemptPublicId", params.attemptPublicId);
  if (params.status) query.set("status", params.status);
  const search = params.search?.trim();
  if (search) query.set("search", search);
  if (params.skill) query.set("skill", params.skill);
  if (params.page !== undefined) query.set("page", String(params.page));
  if (params.size !== undefined || params.page !== undefined) {
    query.set("size", String(params.size ?? DEFAULT_PAGE_SIZE));
  }
  const qs = query.toString();
  return client.request<AnswerListResponse>(
    `${SCORING_ANSWER_ENDPOINTS.answers}${qs ? `?${qs}` : ""}`,
  );
}

/** One row per attempt (student) of a session, with how far its answers got through scoring. */
export function listAttemptReviews(
  client: ApiClient,
  sessionPublicId: string,
): Promise<AttemptReviewItemResponse[]> {
  return client.request<AttemptReviewItemResponse[]>(
    SCORING_ANSWER_ENDPOINTS.attempts(sessionPublicId),
  );
}

export function getAnswer(
  client: ApiClient,
  publicId: string,
): Promise<AnswerReviewDetailResponse> {
  return client.request<AnswerReviewDetailResponse>(SCORING_ANSWER_ENDPOINTS.answer(publicId));
}

export function submitTeacherScore(
  client: ApiClient,
  publicId: string,
  payload: SubmitTeacherScoreRequest,
): Promise<ScoringAnswerResponse> {
  return client.request<ScoringAnswerResponse>(SCORING_ANSWER_ENDPOINTS.teacherScore(publicId), {
    method: "POST",
    body: payload,
  });
}
