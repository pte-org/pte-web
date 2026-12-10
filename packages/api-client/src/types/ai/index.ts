/** Read-only AI administration (com.pte.itembank.internal.generation.controller.AiAdminController). */

export interface AiStatusLimits {
  maxItemsPerBatch: number;
  maxItemsPerUserPerDay: number;
  maxItemsPerDayGlobal: number;
  /** Generation jobs running at once across the platform. */
  maxConcurrentJobs: number;
  /** Jobs of one batch running at once (at most maxConcurrentJobs); each batch row is cut into that many jobs. */
  maxConcurrentJobsPerBatch: number;
  maxCallsPerItem: number;
  /** Hours a paused generation batch is kept before it is cancelled; 0 keeps it. */
  pausedBatchExpiryHours: number;
}

/** Configuration without any secret: a key is reported as present or not, a provider by its host. */
export interface AiStatusResponse {
  generationEnabled: boolean;
  generatorModel: string;
  reviewerModel: string;
  providerHost: string;
  /** The provider's web page (no user info or query); empty when not configured. */
  providerWebUrl: string;
  providerKeyConfigured: boolean;
  speechHost: string;
  /** The speech service's web page (no user info or query); empty when not configured. */
  speechWebUrl: string;
  speechKeyConfigured: boolean;
  promptVersion: number;
  supportedTaskTypes: number;
  limits: AiStatusLimits;
}

export type PromptCategory = "GENERATION" | "REVIEW" | "SCORING" | "SHARED" | "CHATBOT";

/** FIELDS holds the rows of a JSON reply, each "name: example value"; the text sent is the JSON they make. */
export type PromptBlockType = "TEXT" | "LIST" | "CODE" | "LEVELS" | "FIELDS";

export interface PromptLevelRow {
  level: number;
  text: string;
}

export interface PromptBlock {
  type: PromptBlockType;
  /** A small heading above the block; the trait name for a LEVELS block. May be empty. */
  label: string;
  text: string;
  items: string[];
  levels: PromptLevelRow[];
  /** False for reference material the model never receives. */
  sentToAi: boolean;
}

export interface PromptSection {
  /** Stable id, so a page can show it in the user's language. */
  id: string;
  title: string;
  /** Wording that fixes the reply format; not meant to be edited. */
  locked: boolean;
  blocks: PromptBlock[];
}

export interface PromptDocument {
  category: PromptCategory;
  key: string;
  title: string;
  sections: PromptSection[];
  /** The text the model receives; empty when no model is sent a prompt for this entry. */
  assembledText: string;
}

export interface PromptSummary {
  category: PromptCategory;
  key: string;
  title: string;
  /** Skills, or the engines (GEMINI, AZURE, CODE) that do the scoring. */
  tags: string[];
}

export interface PromptCategoryEntries {
  category: PromptCategory;
  entries: PromptSummary[];
}

export interface PromptCatalogResponse {
  promptVersion: number;
  categories: PromptCategoryEntries[];
}

export interface GenerationTaskTypeStats {
  taskType: string;
  saved: number;
  failed: number;
}

export interface GenerationFailureStats {
  code: string;
  count: number;
}

export interface GenerationStatsResponse {
  days: number;
  saved: number;
  failed: number;
  /** Items the reviewer refused after the one rewrite. */
  reviewRejected: number;
  byTaskType: GenerationTaskTypeStats[];
  failures: GenerationFailureStats[];
  /** Provider calls of generation and review in the period and the tokens they used. */
  tokens?: GenerationTokenStats;
}

export interface GenerationTokenStats {
  calls: number;
  tokensIn: number;
  tokensOut: number;
  /** At the configured prices; an estimate, like the chatbot cost. */
  estimatedCostUsd: number;
}

export type PromptVersionStatus = "DRAFT" | "PENDING" | "ACTIVE" | "REJECTED" | "RETIRED";

/** The open proposal of one prompt; a prompt not listed has none and runs its version in use. */
export interface PromptProposalStatus {
  category: PromptCategory;
  key: string;
  status: Extract<PromptVersionStatus, "DRAFT" | "PENDING" | "REJECTED">;
  versionNo: number;
  authorUserPublicId: string | null;
}

/** A section of an editable prompt (no lock: every part can be edited). */
export interface PromptContentSection {
  id: string;
  title: string;
  blocks: PromptBlock[];
}

/** An editable prompt: a title, the blocks before the first heading, and titled sections. */
export interface PromptContent {
  title: string;
  intro: PromptBlock[];
  sections: PromptContentSection[];
}

/** The last test of a version; `current` is false when the content changed after the test ran. */
export interface PromptTestInfo {
  passed: boolean;
  current: boolean;
  note: string | null;
  testedAt: string;
  testedByName: string | null;
}

export interface PromptVersionSummary {
  publicId: string;
  versionNo: number;
  status: PromptVersionStatus;
  authorName: string | null;
  approverName: string | null;
  createdAt: string;
  submittedAt: string | null;
  activatedAt: string | null;
  testPassed: boolean;
}

export interface PromptVersionResponse {
  publicId: string;
  category: PromptCategory;
  key: string;
  versionNo: number;
  status: PromptVersionStatus;
  content: PromptContent;
  /** The text the model would receive from this content. */
  assembledText: string;
  placeholders: string[];
  authorName: string | null;
  authorUserPublicId: string | null;
  approverName: string | null;
  rejectionReason: string | null;
  createdAt: string;
  submittedAt: string | null;
  decidedAt: string | null;
  activatedAt: string | null;
  /** Sent back when saving so a change made by someone else is not overwritten. */
  lockVersion: number;
  test: PromptTestInfo | null;
  /**
   * For prompts whose editor shows only the plain-language sections: the pipeline step that reads each section, by
   * section id (empty for other prompts). The system sections are never sent.
   */
  sectionUsage?: Record<string, PromptSectionUsage>;
  /** The reviewer's criteria as name/question rows; empty for other prompts. Keys are never sent. */
  checklist?: PromptChecklistRow[];
}

/** One reviewer criterion. `rowId` is opaque (null for a new row); a built-in one can be reworded, not removed. */
export interface PromptChecklistRow {
  rowId: string | null;
  name: string;
  question: string;
  builtIn: boolean;
}

/** WRITE: writing the question; WRITE_AND_REVIEW: writing and reviewing it; REVIEW: reviewing it; SCORE: scoring. */
export type PromptSectionUsage = "WRITE" | "WRITE_AND_REVIEW" | "REVIEW" | "SCORE";

/** Starts the prompt's proposal for changes, or replaces the content of the open one. */
export interface PromptProposalRequest {
  content: PromptContent;
  /** The lock version of the open proposal as loaded; omit when there is none yet. */
  expectedLockVersion?: number;
  /** The number of the version in use the editor loaded; required when no proposal is open yet. */
  baseVersionNo?: number;
  /** The reviewer's criteria; omit to keep the stored ones. */
  checklist?: PromptChecklistRow[];
}

/** What the prompt page shows: the version in use, the open proposal (null when none) and the accepted changes. */
export interface PromptWorkspaceResponse {
  live: PromptVersionResponse;
  proposal: PromptVersionResponse | null;
  history: PromptVersionSummary[];
  /** Sections the system depends on: shown read-only, and the server refuses a proposal that changes them. */
  lockedSectionIds?: string[];
}

export interface PromptStatusRequest {
  action: "SUBMIT" | "APPROVE" | "REJECT" | "DISCARD";
  reason?: string;
}

export interface PromptTestResponse {
  passed: boolean;
  note: string;
  /** What the model wrote for the test, cut to a few thousand characters. */
  sampleOutput: string;
  testedAt: string;
}

/** The AI slots an admin can bind; the two BACKUP slots are the shared backup. */
export type AiFeature =
  | "GENERATION_GENERATOR"
  | "GENERATION_REVIEWER"
  | "GENERATION_PICTURE"
  | "SPEECH_SYNTHESIS"
  | "CHAT"
  | "SCORING_TEXT"
  | "SCORING_AUDIO"
  | "PRACTICE_SCORING_TEXT"
  /** Practice speaking: Azure Speech or a model that hears audio. */
  | "PRACTICE_SCORING_AUDIO";

export type AiProviderKind = "OPENAI_COMPATIBLE" | "AZURE_SPEECH" | "KOKORO";

/** A provider as the admin sees it: never the key, only whether one is set and its last characters. */
export interface AiProviderResponse {
  id: string;
  name: string;
  kind: AiProviderKind;
  baseUrl: string | null;
  region: string | null;
  keySet: boolean;
  keyLast4: string | null;
  usedBy: AiFeature[];
}

/** Create or edit a provider; on an edit a null field keeps its value. A new address, region or key is tested before it is kept. */
export interface AiProviderRequest {
  name: string;
  kind: AiProviderKind;
  baseUrl?: string | null;
  region?: string | null;
  apiKey?: string | null;
  testModel?: string | null;
}

export interface AiProviderTestRequest {
  providerId?: string | null;
  kind?: AiProviderKind | null;
  baseUrl?: string | null;
  region?: string | null;
  apiKey?: string | null;
  model?: string | null;
  /** Ask the model to draw one picture instead of answering a short chat (OpenAI-compatible only). */
  picture?: boolean | null;
  /** Ask the model to write down a short recording, proving it hears audio (OpenAI-compatible only). */
  audio?: boolean | null;
}

/** The admin's password, asked again before a stored key is shown. */
export interface AiKeyRevealRequest {
  currentPassword: string;
}

/** A stored key in clear; keep it in memory only and hide it again. */
export interface AiKeyRevealResponse {
  apiKey: string;
}

export interface AiProbeResponse {
  ok: boolean;
  latencyMs: number;
  failureCode: string | null;
  servedModel: string | null;
}

export interface AiModelListResponse {
  available: boolean;
  models: string[];
}

export type AiBackupState = "ACTIVE" | "SAME_AS_MAIN" | "NONE";
export type AiCallOutcome = "OK" | "FALLBACK_USED" | "FAILED";

export interface AiFeatureBindingResponse {
  feature: AiFeature;
  providerId: string | null;
  providerName: string | null;
  model: string | null;
  /** The kind of the main provider in use; null when the feature is not bound. */
  providerKind: AiProviderKind | null;
  backupState: AiBackupState;
  /** The backup the admin set, even when it equals the main one and is not used. */
  backupProviderId: string | null;
  backupProviderName: string | null;
  backupModel: string | null;
  lastOutcome: AiCallOutcome | null;
  lastCode: string | null;
  lastAt: string | null;
}

/** A feature's main provider and model and its own backup; a null backup provider removes the backup. */
export interface AiFeatureBindingRequest {
  providerId?: string | null;
  model?: string | null;
  backupProviderId?: string | null;
  backupModel?: string | null;
}

/** One backup for every bound text feature at once. */
export interface AiTextBackupRequest {
  providerId: string;
  model: string;
}
