import type { ScoreTemplateResponse, ScoreTemplateStatusFilter } from "./types";

/** The API keeps an approved template as DRAFT and only stamps `approvedAt`, so the badge derives the state. */
export function getDisplayStatus(template: ScoreTemplateResponse): ScoreTemplateStatusFilter {
  if (template.status === "DRAFT" && template.approvedAt) {
    return "APPROVED";
  }
  return template.status as ScoreTemplateStatusFilter;
}
