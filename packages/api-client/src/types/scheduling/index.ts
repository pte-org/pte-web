import type { ScoreTemplateFeasibilityResponse } from "../scoretemplate";

export type SessionStatus = "DRAFT" | "READY" | "SCHEDULED" | "OPEN" | "CLOSED" | "CANCELLED";

/**
 * Matches scheduling's real `SessionResponse` record exactly (Plan B, Phase
 * 3 removed `composition` — a student now pins every item of the generated
 * snapshot, there is no host-chosen subset anymore; the dev-merge subscription
 * gate added `subscriptionPublicId` and made `capacity` mandatory).
 */
export interface SessionResponse {
  publicId: string;
  /** Human-readable exam code (e.g. `FPT-261010-K7QM`); optional until every API serving this client returns it. */
  sessionCode?: string;
  name: string;
  tenantId: string;
  subscriptionPublicId: string;
  examVersionPublicId: string | null;
  opensAt: string;
  closesAt: string;
  status: SessionStatus;
  capacity: number;
  examDefinitionPublicId: string | null;
  examDefinitionVersion: number | null;
  examMode: ExamMode | null;
  reusePolicy: ReusePolicy | null;
  seriesKey: string | null;
  draftVersion: number;
  /** Canonical session policy; nullable/optional for older response fixtures. */
  policy?: ExamPolicyResponse | null;
  /** Additive fields; optional so older API fixtures/clients remain source-compatible. */
  selectedSkills?: string[] | null;
  maxRetriesPerStudent?: number;
  /** CEFR mix chosen for this exam; empty when it follows its template. */
  cefrTargets?: { level: string; percent: number }[];
  /** The exam prefers questions the centre has not used in its earlier exams. */
  avoidRepeatedQuestions?: boolean;
}

export interface ExamPolicyResponse {
  replayPolicyType: string;
  replayPolicyLimit: number | null;
  deviceCheckRequired: boolean | null;
  proctorRequired: boolean | null;
  answerIntegrityLevel: string | null;
  lockdownMode: LockdownMode | null;
}

export type ReplayPolicyType = "UNLIMITED" | "LIMITED";
export type AnswerIntegrityLevel = "STANDARD" | "STRICT";

export interface PatchExamPolicyRequest {
  replayPolicyType?: ReplayPolicyType;
  replayPolicyLimit?: number | null;
  deviceCheckRequired?: boolean;
  proctorRequired?: boolean;
  answerIntegrityLevel?: AnswerIntegrityLevel;
  lockdownMode?: LockdownMode | null;
}

/** Host preview of the immutable published snapshot; deliberately answer-stripped. */
export interface ExamPreviewResponse {
  snapshotPublicId: string;
  name: string;
  version: number;
  items: ExamPreviewItem[];
  /** What the exam was built to contain; null for exams built before that was recorded. */
  composition?: ExamCompositionResponse | null;
}

/** The CEFR parts are empty for an exam that was not built to a mix. */
export interface ExamCompositionResponse {
  /** Percent per CEFR level. */
  cefrTarget: Record<string, number>;
  /** Questions due per skill and level. */
  cefrQuotaBySkill: Record<string, Record<string, number>>;
  cefrFallbacks: { taskTypeKey: string; wanted: string; used: string }[];
  totalSeconds: number | null;
  repeatedQuestions: number | null;
  /** The template this exam was built from, which may no longer be the default one. */
  template: { name: string; version: number; ownedByCentre: boolean } | null;
  /** The centre set a mix for this exam that differs from its template's. */
  customCefrMix: boolean;
}

export type ExamItemIssue =
  | "NO_ANSWER"
  | "MULTIPLE_ANSWERS"
  | "GAP_MISMATCH"
  | "INVALID_ANSWER"
  | "KEY_CONFLICT"
  | "DUPLICATE_OPTIONS"
  | "MISSING_PROMPT"
  | "MISSING_AUDIO"
  | "MISSING_IMAGE"
  | "MISSING_REFERENCE";

/** The answer key of the centre's own exam, sent only when the host asks to see it. */
export interface ExamAnswerKeyResponse {
  snapshotPublicId: string;
  items: ExamAnswerKeyItem[];
}

export interface ExamAnswerKeyItem {
  snapshotItemPublicId: string;
  options: ExamAnswerKeyOption[];
  /** Typed keys: one per gap, the accepted short answers, or the dictated sentence. */
  correctAnswers: string[];
  /** Zero-based positions of the wrong words in the prompt. */
  wordPositions: number[];
  /** Model answer or transcript. */
  referenceAnswer: string | null;
}

export interface ExamAnswerKeyOption {
  orderIndex: number;
  text: string;
  correct: boolean;
  /** Zero-based gap the option belongs to; null when the question has no gaps. */
  gapIndex: number | null;
}

export interface ExamPreviewItem {
  orderIndex: number;
  /** Stable identity inside this immutable snapshot; use with snapshotPublicId for answer keys. */
  snapshotItemPublicId: string;
  section: string;
  taskType: string;
  taskTypeKey: string | null;
  taskTypeCode: string;
  taskTypeDisplayName: string;
  title: string;
  promptText: string | null;
  audioUrl: string | null;
  imageUrl: string | null;
  minWordCount: number | null;
  maxWordCount: number | null;
  options: ExamPreviewOption[];
  sourceQuestionPublicId: string | null;
  runtime: TaskRuntimeProfile | null;
  runtimeMappingVersion: string | null;
  runtimeMappingStatus: string | null;
  prepSeconds: number;
  responseSeconds: number;
  preListenSeconds: number | null;
  preRecordSeconds: number | null;
  audioDurationSeconds: number | null;
  audioUrlExpiresAt: string | null;
  imageUrlExpiresAt: string | null;
  /** Current CEFR level of the source question; null when it has none. */
  cefrLevel?: string | null;
  /** Faults the server found automatically. */
  issues?: ExamItemIssue[];
}

/** Serialized assessment runtime contract used by the Flutter renderer registry. */
export interface TaskRuntimeProfile {
  taskTypeCode: string;
  profileKey: string;
  profileVersion: number;
  behaviorKey: string;
  rendererKey: string;
  answerSchemaVersion: number;
  scoringProfileKey: string;
  scoringProfileVersion: number;
  requiredClientCapabilities: string[];
  status: string;
  screenKey: string;
  contractVersion: number;
  scoringMode: string;
  minSupportedAppVersion: string;
  authoringContractKey: string;
  authoringContractVersion: number | null;
}

/** Scoring flags are intentionally absent. */
export interface ExamPreviewOption {
  orderIndex: number;
  blankIndex: number | null;
  text: string;
}

export type ExamMode = "OFFICIAL_EXAM";
export type LockdownMode = "NONE" | "STANDARD" | "STRICT";
export type ReusePolicy =
  | "ALLOW"
  | "EXCLUDE_STARTED_IN_SERIES"
  | "EXCLUDE_ASSIGNED_IN_SERIES"
  | "BLOCK_ON_SCHEDULE_OVERLAP";

/**
 * Matches scheduling's real `CreateSessionRequest` record exactly (Plan B,
 * Phase 3 generates the exam from `skills` — 1-4 distinct sections, not a
 * pre-published `snapshotPublicId` chosen by hand; the dev-merge subscription
 * gate requires `subscriptionPublicId` and made `capacity` mandatory).
 */
export interface CreateSessionRequest {
  name: string;
  subscriptionPublicId: string;
  skills: string[];
  opensAt: string;
  closesAt: string;
  examMode?: ExamMode | null;
  lockdownMode?: LockdownMode | null;
  capacity: number;
}

/** Matches scheduling's real `EnrollmentResponse` record exactly. */
export interface EnrollmentResponse {
  publicId: string;
  sessionPublicId: string;
  studentPublicId: string;
}

/** Matches scheduling's real `BulkEnrollRequest`/`BulkEnrollResponse` records exactly. */
export interface BulkEnrollRequest {
  studentPublicIds: string[];
}

export interface BulkEnrollResponse {
  enrolled: string[];
  alreadyEnrolled: string[];
  skippedByConflict: SlotConflict[];
}

export interface SlotConflict {
  studentPublicId: string;
  conflictingSessionPublicId: string;
  conflictingSessionName: string;
}

/** Matches scheduling's real `ProctorAssignmentResponse` record exactly. */
export interface ProctorAssignmentResponse {
  publicId: string;
  sessionPublicId: string;
  proctorPublicId: string;
}

/** Matches scheduling's real `AssignProctorRequest` record exactly. */
export interface AssignProctorRequest {
  proctorPublicId: string;
}

/** Matches the real `AssignClassRequest`/`SessionClassAssignmentResponse` records of `SessionClassController`. */
export interface AssignClassRequest {
  classPublicId: string;
}

export interface SessionClassAssignmentResponse {
  sessionPublicId: string;
  classPublicId: string;
}

/**
 * Matches scheduling's real `StudentEnrollmentResponse` record exactly —
 * backs `admin`'s (FE's) pending-exam-request transfer warning. `opensAt`/
 * `closesAt` are ISO instants (backend `Instant`, serialized as strings).
 */
export interface StudentEnrollmentResponse {
  enrollmentPublicId: string;
  sessionPublicId: string;
  sessionName: string;
  status: SessionStatus;
  opensAt: string;
  closesAt: string;
}

export interface CreateExamDraftRequest {
  name: string;
  examDefinitionPublicId: string;
  subscriptionPublicId: string;
  opensAt: string;
  closesAt: string;
  examMode?: ExamMode | null;
  reusePolicy?: ReusePolicy | null;
  seriesKey?: string | null;
  capacity: number;
  selectedSkills?: string[];
  maxRetriesPerStudent?: number;
  lockdownMode?: LockdownMode | null;
  /** Leave out to follow the template's CEFR mix. */
  cefrTargets?: { level: string; percent: number }[];
  /** Prefer questions the centre has not used in its earlier exams; leave out for no preference. */
  avoidRepeatedQuestions?: boolean;
  /** Proctors assigned together with the draft; leave out to assign them later. */
  proctors?: { proctorPublicId: string }[];
}

export interface PatchExamDraftRequest {
  name?: string;
  examDefinitionPublicId?: string;
  subscriptionPublicId?: string;
  opensAt?: string;
  closesAt?: string;
  examMode?: ExamMode;
  reusePolicy?: ReusePolicy;
  seriesKey?: string | null;
  capacity?: number;
  expectedVersion?: number;
  selectedSkills?: string[];
  maxRetriesPerStudent?: number;
  lockdownMode?: LockdownMode | null;
  /** Leave out to keep the current mix; an empty list returns to the template's. */
  cefrTargets?: { level: string; percent: number }[];
  /** Leave out to keep the current choice. */
  avoidRepeatedQuestions?: boolean;
}

export interface PatchExamScheduleRequest {
  name?: string;
  opensAt?: string;
  closesAt?: string;
  expectedVersion?: number;
}

export type AudienceSourceType = "STUDENT" | "CLASS" | "PROGRAM";

export interface AudienceSourceRequest {
  sourceType: AudienceSourceType;
  sourcePublicId: string;
}

export interface AudienceSourceResponse extends AudienceSourceRequest {
  publicId: string;
}

export type AudienceMemberStatus = "CANDIDATE" | "ELIGIBLE" | "EXCLUDED" | "ENROLLED";
export type AudienceDecisionReason =
  | "DUPLICATE_SOURCE"
  | "ALREADY_ASSIGNED"
  | "ALREADY_STARTED"
  | "SCHEDULE_OVERLAP"
  | "OUTSIDE_TENANT"
  | "CAPACITY_EXCEEDED"
  | "MISSING_PHOTO";

export interface AudienceMemberResponse {
  studentPublicId: string;
  status: AudienceMemberStatus;
  reason: AudienceDecisionReason | null;
  sourceSummary: string;
  priorSessionPublicId: string | null;
  priorSessionName: string | null;
  priorStatus: SessionStatus | null;
}

export interface AudiencePreviewResponse {
  candidateCount: number;
  duplicateCount: number;
  eligibleCount: number;
  excludedCount: number;
  blockedCount: number;
  capacity: number;
  capacityReady: boolean;
  members: AudienceMemberResponse[];
}

export interface ExamPreflightResponse {
  ready: boolean;
  examDefinition: ScoreTemplateFeasibilityResponse;
  audience: AudiencePreviewResponse;
  subscriptionReady: boolean;
  windowReady: boolean;
  overlapReady: boolean;
  issues: string[];
}

export type GenerationJobStatus = "QUEUED" | "RUNNING" | "SUCCEEDED" | "FAILED" | "CANCELLED";

export interface GenerationJobResponse {
  publicId: string;
  sessionPublicId: string;
  status: GenerationJobStatus;
  formsTotal: number;
  formsCompleted: number;
  algorithmVersion: string;
}

/** One person already taken by another exam in a time window, and the exam that takes them. */
export interface BusyMember {
  memberPublicId: string;
  sessionPublicId: string;
  sessionName: string;
  opensAt: string;
  closesAt: string;
}

/** Students enrolled in, and proctors assigned to, an exam overlapping the asked window. */
export interface SessionAvailabilityResponse {
  students: BusyMember[];
  proctors: BusyMember[];
}

export interface SessionAvailabilityQuery {
  opensAt: string;
  closesAt: string;
  /** The exam being edited, so its own students and proctors do not count as busy. */
  excludeSessionPublicId?: string;
}
