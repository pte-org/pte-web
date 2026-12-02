import {
  ActivityIcon,
  BookOpenIcon,
  ClipboardCheckIcon,
  ClipboardIcon,
  LayoutTemplateIcon,
  LibraryBigIcon,
  MessageSquareTextIcon,
  MicIcon,
  PanelsTopLeftIcon,
  PencilIcon,
  type ChipTone,
} from "@pte/ui";

export const SCORING_RUBRIC_BASE_PATH = "/admin/scoring-rubric";

/** Display order of the four communicative skills; a task type is listed under every skill it counts toward. */
export const RUBRIC_SKILLS = ["SPEAKING", "WRITING", "READING", "LISTENING"] as const;
export const RUBRIC_SKILL_FILTER_ALL = "ALL";

/** Shown instead of a fixed maximum for a per-word trait (Read Aloud Content: N = words in the passage). */
export const PER_WORD_MAX_SYMBOL = "N";

/** Without a version id the server answers with the ACTIVE rubric version. */
const ACTIVE_VERSION_KEY = "ACTIVE";

export const SCORING_RUBRIC_QUERY_KEYS = {
  all: ["scoringRubric"] as const,
  taskTypes: (versionId: string | null) =>
    [...SCORING_RUBRIC_QUERY_KEYS.all, "taskTypes", versionId ?? ACTIVE_VERSION_KEY] as const,
  taskType: (taskType: string, versionId: string | null) =>
    [
      ...SCORING_RUBRIC_QUERY_KEYS.all,
      "taskType",
      taskType,
      versionId ?? ACTIVE_VERSION_KEY,
    ] as const,
  versions: () => [...SCORING_RUBRIC_QUERY_KEYS.all, "versions"] as const,
};

/** The page of one task type; {@code versionId} shows that version's rubric instead of the active one. */
export const scoringRubricDetailHref = (taskType: string, versionId?: string): string =>
  `${SCORING_RUBRIC_BASE_PATH}/${encodeURIComponent(taskType)}${versionId ? `?${RUBRIC_VERSION_PARAM}=${encodeURIComponent(versionId)}` : ""}`;

/** Query parameter that names the rubric version a task type page shows. */
export const RUBRIC_VERSION_PARAM = "version";

/** One colour per scorer in the task-type list's "scored by" column; an unknown scorer stays neutral. */
export const SCORING_METHOD_TONES: Record<string, ChipTone> = {
  AI_LLM: "brand",
  AZURE: "action",
  MECHANICAL: "neutral",
  OBJECTIVE: "mint",
};

/** A card's icon identifies the criterion regardless of how it is scored. */
export const TRAIT_ICONS: Readonly<Partial<Record<string, typeof ClipboardIcon>>> = {
  CONTENT: ClipboardIcon,
  FORM: LayoutTemplateIcon,
  GRAMMAR: PencilIcon,
  VOCABULARY: BookOpenIcon,
  PRONUNCIATION: MicIcon,
  ORAL_FLUENCY: ActivityIcon,
  DEVELOPMENT_STRUCTURE_COHERENCE: PanelsTopLeftIcon,
  GENERAL_LINGUISTIC_RANGE: MessageSquareTextIcon,
  VOCABULARY_RANGE: LibraryBigIcon,
  SPELLING: ClipboardCheckIcon,
};
