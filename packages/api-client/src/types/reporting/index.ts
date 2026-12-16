export interface SkillScoreResponse {
  skill: string;
  score: number | null;
  sufficientData: boolean;
  /** Sum of the pinned template weights that had publishable scores. */
  appliedWeight: number | null;
  /** The range the score is on; null or absent when there is none. */
  scaleMin?: number | null;
  scaleMax?: number | null;
}

export interface ReportResponse {
  attemptPublicId: string;
  sessionPublicId: string;
  published: boolean;
  publishedAt: string | null;
  immutableSnapshot: boolean;
  overall: SkillScoreResponse | null;
  communicativeSkills: SkillScoreResponse[];
  /** True only on a host's unpublished view: answers an examiner has not scored yet were counted by their AI score. */
  includesUnselectedAiScores: boolean;
}

export interface ReportPublicationBlockerResponse {
  attemptPublicId: string;
  answerPublicId: string | null;
  section: string | null;
  taskType: string | null;
  reason: string;
}

export interface ReportPublicationReadinessResponse {
  sessionPublicId: string;
  sessionClosed: boolean;
  submittedAttemptCount: number;
  readyAttemptCount: number;
  blockerCount: number;
  canPublish: boolean;
  blockers: ReportPublicationBlockerResponse[];
}

export interface ReportPublicationSummaryResponse {
  sessionPublicId: string;
  publicationPublicId: string;
  publishedByPublicId: string;
  publishedAt: string;
  cohortSize: number;
  publishedReportCount: number;
}
