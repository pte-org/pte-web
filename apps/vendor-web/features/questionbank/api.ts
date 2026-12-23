"use client";

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import {
  archiveQuestion,
  deleteQuestion,
  approveQuestion,
  createQuestion,
  createQuestionRevision,
  getQuestionStats,
  getMediaPreview,
  getQuestion,
  listQuestionRevisions,
  listQuestions,
  publishQuestion,
  rejectQuestion,
  withdrawQuestion,
  submitQuestionApproval,
  submitQuestionsForApproval,
  approveQuestions,
  type BulkQuestionRequest,
  type BulkQuestionResult,
  updateQuestion,
  unarchiveQuestion,
  type CreateQuestionRequest,
  type MediaPreviewResponse,
  type PagedResult,
  type QuestionResponse,
  type QuestionFilters,
  type UpdateQuestionRequest,
} from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { QUESTION_STATS_QUERY_KEY, QUESTIONS_QUERY_KEY } from "./constants";
import { resolveCurrentPool } from "./poolAvailability";
import type { Question, QuestionPool, QuestionSkill, QuestionStats, QuestionStatus } from "./types";

const SKILL_MAP: Partial<Record<string, QuestionSkill>> = {
  LISTENING: "listening",
  READING: "reading",
  WRITING: "writing",
  SPEAKING: "speaking",
};

const STATUS_MAP: Record<string, QuestionStatus> = {
  DRAFT: "draft",
  PENDING_APPROVAL: "pending_approval",
  APPROVED: "published",
  PUBLISHED: "published",
  ARCHIVED: "archived",
};

const SERVER_PAGE_SIZE = 100;

function mapStatus(value: QuestionResponse["status"]): QuestionStatus {
  return STATUS_MAP[value] ?? "draft";
}

export function mapPool(
  value: Pick<QuestionResponse, "pool" | "availableForExam" | "availableForPractice"> | undefined,
): QuestionPool {
  return value && resolveCurrentPool(value) === "PRACTICE" ? "practice" : "exam";
}

/**
 * `QuestionResponse` has no single human-readable field, so the list shows the first text a
 * question has: the prompt, else an answer, else its first option (options-only task types such
 * as RE_ORDER_PARAGRAPHS have no prompt text).
 */
function summaryOf(response: QuestionResponse): string {
  const candidates = [
    response.promptText,
    response.correctAnswerText,
    response.referenceAnswerText,
    response.options[0]?.text,
  ];
  return candidates.find((text) => text?.trim()) ?? "—";
}

function mapQuestion(response: QuestionResponse): Question {
  return {
    id: response.publicId,
    skill: SKILL_MAP[response.section] ?? "reading",
    taskType: response.pteTaskType,
    content: summaryOf(response),
    status: mapStatus(response.status),
    pool: mapPool(response),
    rejectionReason: response.rejectionReason,
    canDeleteDraft: response.canDeleteDraft,
    canArchive: response.canArchive,
    deleteBlockReason: response.deleteBlockReason,
    updatedAt: response.updatedAt,
    cefrLevel: response.cefrLevel ?? null,
    authorId: response.authorUserPublicId ?? null,
    generationMeta: response.generationMeta ?? null,
  };
}

async function fetchQuestions(
  filters: QuestionFilters,
  page: number,
  size: number,
): Promise<PagedResult<Question>> {
  if (size >= 1000) {
    const firstPage = await listQuestions(apiClient, filters, 0, SERVER_PAGE_SIZE);
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(firstPage.meta.totalPages - 1, 0) }, (_, index) =>
        listQuestions(apiClient, filters, index + 1, SERVER_PAGE_SIZE),
      ),
    );
    const data = [firstPage, ...remainingPages].flatMap((result) => result.data.map(mapQuestion));

    return {
      data,
      meta: {
        ...firstPage.meta,
        page: 0,
        size: data.length,
        totalElements: data.length,
        totalPages: 1,
        first: true,
        last: true,
        hasNext: false,
        hasPrevious: false,
      },
    };
  }

  const result = await listQuestions(apiClient, filters, page, size);
  return {
    ...result,
    data: result.data.map(mapQuestion),
  };
}

export function useQuestions(
  filters: QuestionFilters,
  page: number,
  size: number,
): UseQueryResult<PagedResult<Question>> {
  return useQuery({
    queryKey: [
      ...QUESTIONS_QUERY_KEY,
      filters.taskType ?? "",
      filters.section ?? "",
      filters.status ?? "",
      filters.pool ?? "",
      filters.q ?? "",
      filters.cefrLevel ?? "",
      filters.aiGenerated ?? "",
      page,
      size,
    ],
    queryFn: () => fetchQuestions(filters, page, size),
    placeholderData: keepPreviousData,
  });
}

export function useQuestionStats(): UseQueryResult<QuestionStats> {
  return useQuery({
    queryKey: QUESTION_STATS_QUERY_KEY,
    queryFn: async () => {
      const stats = await getQuestionStats(apiClient);
      return {
        total: String(stats.total),
        totalTrend: "",
        listening: String(stats.listening),
        listeningNote: "",
        reading: String(stats.reading),
        readingNote: "",
        writing: String(stats.writing),
        writingNote: "",
        speaking: String(stats.speaking),
        speakingNote: "",
        draft: String(stats.draft),
        draftNote: "",
      };
    },
  });
}

export function useQuestion(publicId: string): UseQueryResult<QuestionResponse> {
  return useQuery({
    queryKey: [...QUESTIONS_QUERY_KEY, publicId],
    queryFn: () => getQuestion(apiClient, publicId),
    enabled: Boolean(publicId),
  });
}

/** Every revision of the question's group, newest first (content history of published questions). */
export function useQuestionRevisions(publicId: string): UseQueryResult<QuestionResponse[]> {
  return useQuery({
    queryKey: [...QUESTIONS_QUERY_KEY, publicId, "revisions"],
    queryFn: () => listQuestionRevisions(apiClient, publicId),
    enabled: Boolean(publicId),
  });
}

export const MEDIA_PREVIEW_QUERY_KEY = ["questionMediaPreview"] as const;

export function useMediaPreview(
  mediaPublicId: string | null | undefined,
): UseQueryResult<MediaPreviewResponse> {
  return useQuery({
    queryKey: [...MEDIA_PREVIEW_QUERY_KEY, mediaPublicId],
    queryFn: () => getMediaPreview(apiClient, mediaPublicId as string),
    enabled: Boolean(mediaPublicId),
    staleTime: 30_000,
    retry: 1,
  });
}

function useInvalidateQuestionsOnSuccess(): () => void {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: QUESTIONS_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: QUESTION_STATS_QUERY_KEY });
  };
}

export function usePublishQuestion(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({
    mutationFn: (id: string) => publishQuestion(apiClient, id),
    onSuccess,
  });
}

export function useArchiveQuestion(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({
    mutationFn: (id: string) => archiveQuestion(apiClient, id),
    onSettled: onSuccess,
  });
}

export function useDeleteQuestion(): UseMutationResult<void, unknown, string> {
  const invalidate = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (id) => deleteQuestion(apiClient, id), onSettled: invalidate });
}

export function useUnarchiveQuestion(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({
    mutationFn: (id: string) => unarchiveQuestion(apiClient, id),
    onSuccess,
  });
}

export function useCreateQuestion(): UseMutationResult<
  QuestionResponse,
  unknown,
  CreateQuestionRequest
> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (payload) => createQuestion(apiClient, payload), onSuccess });
}

export function useUpdateQuestion(): UseMutationResult<
  QuestionResponse,
  unknown,
  { id: string; payload: UpdateQuestionRequest }
> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({
    mutationFn: ({ id, payload }) => updateQuestion(apiClient, id, payload),
    onSuccess,
  });
}

export function useCreateQuestionRevision(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (id) => createQuestionRevision(apiClient, id), onSuccess });
}

export function useSubmitQuestionApproval(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (id) => submitQuestionApproval(apiClient, id), onSuccess });
}

/** Sends the picked drafts, or every draft, for approval in one request. */
export function useSubmitQuestionsForApproval(): UseMutationResult<BulkQuestionResult, unknown, BulkQuestionRequest> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (body) => submitQuestionsForApproval(apiClient, body), onSuccess });
}

/** Approves the picked questions, or every waiting one, in one request. */
export function useApproveQuestions(): UseMutationResult<BulkQuestionResult, unknown, BulkQuestionRequest> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (body) => approveQuestions(apiClient, body), onSuccess });
}

export function useApproveQuestion(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (id) => approveQuestion(apiClient, id), onSuccess });
}

export function useWithdrawQuestion(): UseMutationResult<QuestionResponse, unknown, string> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({ mutationFn: (id) => withdrawQuestion(apiClient, id), onSuccess });
}

export function useRejectQuestion(): UseMutationResult<
  QuestionResponse,
  unknown,
  { id: string; reason: string }
> {
  const onSuccess = useInvalidateQuestionsOnSuccess();
  return useMutation({
    mutationFn: ({ id, reason }) => rejectQuestion(apiClient, id, reason),
    onSuccess,
  });
}
