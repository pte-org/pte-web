import type {
  ScoreTemplateItemRequest,
  ScoreTemplateItemResponse,
  ScoreTemplatePolicy,
  ScoreTemplateResponse,
} from "@pte/api-client";

export type { ScoreTemplateItemResponse, ScoreTemplatePolicy, ScoreTemplateResponse };

/** `APPROVED` is display-only: the API keeps an approved template as DRAFT with `approvedAt` set. */
export type ScoreTemplateStatusFilter = "ACTIVE" | "PENDING_APPROVAL" | "APPROVED" | "DRAFT" | "RETIRED";

/**
 * One row of a DRAFT being edited. Numeric/weight fields stay `string`
 * while the admin types (mirrors `GrantQuotaModal`'s `amount: string`
 * convention) — parsed to numbers only at submit time in
 * `useReplaceScoreTemplateItems`'s caller.
 */
export interface ScoreTemplateItemDraft {
  taskType: string;
  taskTypeKey: string;
  section: string;
  sequence: number;
  minCount: string;
  maxCount: string;
  prepSeconds: string;
  responseSeconds: string;
  overallWeight: string;
  speakingWeight: string;
  writingWeight: string;
  readingWeight: string;
  listeningWeight: string;
}

/** A row as the read-only detail (API response) or the DRAFT editor (string-typed draft) holds it. */
export type ScoreTemplateItem = ScoreTemplateItemDraft | ScoreTemplateItemResponse;

export function toDraft(item: ScoreTemplateItemResponse): ScoreTemplateItemDraft {
  return {
    taskType: item.taskType ?? item.taskTypeKey,
    taskTypeKey: item.taskTypeKey,
    section: item.section,
    sequence: item.sequence,
    minCount: String(item.minCount),
    maxCount: String(item.maxCount),
    prepSeconds: String(item.prepSeconds),
    responseSeconds: String(item.responseSeconds),
    overallWeight: String(item.overallWeight),
    speakingWeight: String(item.speakingWeight),
    writingWeight: String(item.writingWeight),
    readingWeight: String(item.readingWeight),
    listeningWeight: String(item.listeningWeight),
  };
}

function toNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function fromDraft(draft: ScoreTemplateItemDraft): ScoreTemplateItemRequest {
  return {
    taskType: draft.taskType,
    taskTypeKey: draft.taskTypeKey || draft.taskType,
    section: draft.section,
    sequence: draft.sequence,
    minCount: toNumber(draft.minCount),
    maxCount: toNumber(draft.maxCount),
    prepSeconds: toNumber(draft.prepSeconds),
    responseSeconds: toNumber(draft.responseSeconds),
    speakingWeight: toNumber(draft.speakingWeight),
    writingWeight: toNumber(draft.writingWeight),
    readingWeight: toNumber(draft.readingWeight),
    listeningWeight: toNumber(draft.listeningWeight),
  };
}
