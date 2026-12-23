import type { SkillName } from "@pte/api-client";

export const HOST_TEMPLATES_QUERY_KEY = "hostExamTemplates";
export const HOST_TEMPLATES_ROUTE = "/host/exam-templates";

/** Totals are decimals (e.g. 62.50), so compare with a tolerance instead of `===`. */
export const WEIGHT_TOLERANCE = 0.005;
export const FULL_SKILL_WEIGHT = 100;

export const SKILLS: readonly SkillName[] = ["SPEAKING", "WRITING", "READING", "LISTENING"];

export const SKILL_LABELS: Record<SkillName, string> = {
  SPEAKING: "Speaking",
  WRITING: "Writing",
  READING: "Reading",
  LISTENING: "Listening",
};

export type RedistributionMode = "PROPORTIONAL" | "EQUAL" | "MANUAL";
export const DEFAULT_REDISTRIBUTION_MODE: RedistributionMode = "PROPORTIONAL";

export const HOST_TEMPLATES_TEXT = {
  TITLE: "Exam templates",
  CREATE: "Create template",
  CREATE_TITLE: "New template from the default",
  CREATE_HINT:
    "A new template starts as a copy of the default template. You can then remove task types and adjust the weights.",
  NAME_LABEL: "Template name",
  NAME_PLACEHOLDER: "e.g. Reading and Listening only",
  COL_VERSION: "Version",
  COL_NAME: "Name",
  SEARCH_PLACEHOLDER: "Search by template name or version",
  SEARCH_ARIA_LABEL: "Search templates by name or version",
  STATUS_FILTER_ALL: "All statuses",
  STANDARD_BADGE: "Pearson standard",
  CUSTOMISED_BADGE: "Customised",
  CUSTOMISED_HINT: "Differs from the default template: {reasons}",
  COL_STATUS: "Status",
  COL_TASKS: "Task types",
  COL_ACTIONS: "Actions",
  EMPTY_TITLE: "No templates yet",
  EMPTY_TEXT: "Create a template from the default one to choose which task types an exam contains.",
  LOAD_FAILED: "Failed to load templates.",
  OPEN: "View",
  CLONE: "Clone to new draft",
  EDIT: "Edit",
  ACTIVATE: "Activate",
  RETIRE: "Retire",
  DELETE: "Delete",
  CANCEL: "Cancel",
  CREATE_SUBMIT: "Create",
  CONFIRM_DELETE_TITLE: "Delete this draft?",
  CONFIRM_DELETE_TEXT: "The draft will be removed permanently.",
  CONFIRM_RETIRE_TITLE: "Retire this template?",
  CONFIRM_RETIRE_TEXT:
    "It can no longer be chosen for new exams. Exams that already use it are not affected.",
  CONFIRM_ACTIVATE_TITLE: "Activate this template?",
  CONFIRM_ACTIVATE_TEXT:
    "Once activated, the template appears in the list you choose from when you create an exam. It is not applied to exams automatically.",
  ACTION_FAILED: "We couldn't complete this action. Please try again.",
  ACTIVATE_POOL_SHORT:
    "Can't activate yet: some task types don't have enough approved questions. Open the template and check the Available / needed column, or remove those task types.",
  ACTIVATE_WEIGHTS_INVALID:
    "Can't activate: each skill's weights must total exactly 100. Open the template and adjust the weights.",
  STATUS_DRAFT: "Draft",
  STATUS_ACTIVE: "Available",
  STATUS_RETIRED: "Retired",
  STATUS_PENDING_APPROVAL: "Pending",
  DEFAULT_BADGE: "Default",
  DEFAULT_HINT:
    "Provided by the platform. Choose it when creating an exam, or create a new template from it.",
} as const;

export const EDITOR_TEXT = {
  BACK: "Back to templates",
  NOT_FOUND: "Template not found.",
  READ_ONLY: "Only a draft can be edited. Duplicate this template to change it.",
  NAME_LABEL: "Template name",
  ALL_SECTIONS: "All sections",
  VIEW_LABEL: "Table view",
  VIEW_STRUCTURE: "Questions",
  VIEW_WEIGHTS: "Weights",
  INFO_TITLE: "Template info",
  INFO_CREATED_BY: "Created by",
  INFO_CREATED: "Created",
  INFO_UPDATED: "Updated",
  INFO_CEFR_MIX: "CEFR mix",
  INFO_CEFR_MIX_NONE: "Not set",
  INFO_CEFR_TOTAL: "Total",
  INFO_CEFR_INVALID: "Use whole numbers from 0 to 100 that add up to 100.",
  INFO_UNKNOWN: "Unknown",
  INFO_SYSTEM: "System",
  ACTIONS_LABEL: "Template actions",
  TASKS_TITLE: "Task types",
  ADD_TYPE: "Add task type",
  ADD_TYPE_NONE: "Every task type of the default template is already here. Remove one to add it back.",
  ADD_TYPE_MENU: "Task types to add",
  TOTAL_QUESTIONS: "Total: {range} questions",
  SECTION_QUESTIONS: "{label}: {range} questions",
  EDIT_NAME: "Rename template",
  SECONDS_SHORT: "sec",
  DRAG_HANDLE: "Drag to reorder",
  DURATION_TITLE: "Planned duration",
  PART_SPEAKING_WRITING: "Speaking & Writing",
  PART_READING: "Reading",
  PART_LISTENING: "Listening",
  MINUTES_SHORT: "min",
  DURATION_WINDOW: "Window",
  DURATION_FITS: "Can fit",
  DURATION_NO_FIT: "Cannot fit",
  DURATION_CEILING: "Test ceiling",
  DURATION_TOTAL: "Estimated total",
  COL_TASK: "Task type",
  COL_SKILL: "Skill",
  COL_COUNT: "Questions",
  COUNT_MIN: "minimum questions",
  COUNT_MAX: "maximum questions",
  COUNT_INVALID: "The minimum number of questions cannot be greater than the maximum.",
  COUNTS_INVALID:
    "Each task type needs at least 1 question and a minimum no greater than its maximum. Check:",
  COL_POOL: "Available / needed",
  COL_PREP: "Prep",
  COL_RESPONSE: "Response",
  COL_PART_TIMED: "Part time",
  EXAM_DURATION_TITLE: "Exam duration",
  PART_TIMES_HINT:
    "Set the minutes of Reading and Listening here; every question of the part, Summarize Spoken Text included, shares that time. Speaking & Writing follows the time of each task type.",
  POOL_OK: "Enough published questions for this task type.",
  POOL_SHORT:
    "Not enough published questions for this task type: {available} available, {required} needed.",
  POOL_SUMMARY:
    "{count} task type(s) do not have enough questions yet. You can still save the draft, but activation is blocked until they do.",
  WEIGHT_LOCKED:
    "The default template gives this task type no weight for this skill, so it cannot be changed.",
  REMOVE: "Remove",
  NO_TASKS: "A template needs at least one task type.",
  SAVE: "Save",
  SAVING: "Saving...",
  SAVED: "Template saved.",
  ACTIVATED: "Template activated.",
  SAVE_FIRST: "Save your changes before activating.",
  WEIGHTS_INVALID:
    "Each skill's weights must total 100 (a skill with no tasks of its own may stay at 0). Check:",
  OVERALL_ZERO: "At least one skill must carry weight.",
  BALANCE: "Balance weights",
  BALANCE_TITLE: "Balance skill weights",
  BALANCE_INTRO:
    "Removing a task type leaves a gap in the skill totals. Choose how to fill it. Nothing changes until you apply.",
  BALANCE_ALREADY: "All skills already total 100 (or 0). Nothing to balance.",
  APPLY: "Apply",
  CLOSE: "Close",
  SUGGEST_FAILED: "Could not compute a suggestion.",
  MANUAL_NOTE: "Close this dialog and edit the weights in the table yourself.",
} as const;

export const MODE_TEXT: Record<RedistributionMode, { label: string; hint: string }> = {
  PROPORTIONAL: {
    label: "Keep the old ratio",
    hint: "Recommended. The missing points are shared out in the same proportions the remaining tasks already had.",
  },
  EQUAL: {
    label: "Split equally",
    hint: "Every remaining task of the skill receives the same number of extra points.",
  },
  MANUAL: {
    label: "Adjust by hand",
    hint: "Nothing is changed for you. Edit the weights in the table until each skill totals 100.",
  },
};
