export const APPLICATIONS_QUERY_KEY = ["commercialization", "applications"] as const;
export const APPLICATION_QUERY_KEY = (publicId: string) =>
  ["commercialization", "application", publicId] as const;
export const PLANS_QUERY_KEY = ["commercialization", "plans"] as const;
export const SETTINGS_QUERY_KEY = ["commercialization", "settings"] as const;
export const LICENSE_CODES_QUERY_KEY = ["commercialization", "license-codes"] as const;
export const LICENSE_CODES_PAGE_QUERY_KEY = (params: {
  page: number;
  size: number;
  status: string;
  planId: string;
  tenantId: string;
  search: string;
}) => [...LICENSE_CODES_QUERY_KEY, params] as const;

export const PLATFORM_SETTING_KEYS = {
  FREE_STUDENT_LIMIT: "free_student_limit",
  APPLICATION_RESPONSE_SLA_HOURS: "tenant_application_response_sla_hours",
  ORDER_PENDING_TTL_MINUTES: "order_pending_ttl_minutes",
  EXAM_ANSWER_GRACE_SECONDS: "exam_answer_grace_seconds",
  AI_QUESTION_GENERATION_ENABLED: "ai_question_generation_enabled",
  AI_EXAM_SCORING_ENABLED: "ai_exam_scoring_enabled",
  AI_PRACTICE_SCORING_ENABLED: "ai_practice_scoring_enabled",
  AI_CHAT_ENABLED: "ai_chat_enabled",
  AI_PICTURE_GENERATION_ENABLED: "ai_picture_generation_enabled",
  GENERATION_IMAGE_MAX_ATTEMPTS: "question_generation_max_image_attempts",
  GENERATION_IMAGE_FALLBACK_TO_CHART: "question_generation_image_fallback_to_chart",
  GENERATION_MAX_ROUNDS_PER_ITEM: "question_generation_max_rounds_per_item",
  PRACTICE_SCORING_RATE_LIMIT_PER_MINUTE: "practice_scoring_rate_limit_per_minute",
  PRACTICE_SCORING_MAX_RETRIES: "practice_scoring_max_retries",
} as const;
export const PLATFORM_SETTING_CATEGORY_COMMERCIAL = "COMMERCIAL";
export const PLATFORM_SETTING_CATEGORY_AI = "AI";
export const PLATFORM_SETTING_CATEGORY = PLATFORM_SETTING_CATEGORY_COMMERCIAL;

export type PlatformSettingKey = (typeof PLATFORM_SETTING_KEYS)[keyof typeof PLATFORM_SETTING_KEYS];

export interface PlatformSettingPresentation {
  label: string;
  description: string;
  unit: string;
  /** What stops working while this switch is off. A switch with one asks for confirmation before being saved off. */
  offWarning?: string;
  /** Mark as boolean for toggle/switch rendering. */
  isBoolean?: boolean;
}

/**
 * What the number in a time field counts, so a chip can restate it in the next bigger unit ("72 hours" is 3 days).
 * Kept apart from the presentation because that object is translated word for word and these are not words.
 */
export const PLATFORM_SETTING_TIME_UNITS: Partial<Record<PlatformSettingKey, "seconds" | "minutes" | "hours">> = {
  [PLATFORM_SETTING_KEYS.APPLICATION_RESPONSE_SLA_HOURS]: "hours",
  [PLATFORM_SETTING_KEYS.ORDER_PENDING_TTL_MINUTES]: "minutes",
  [PLATFORM_SETTING_KEYS.EXAM_ANSWER_GRACE_SECONDS]: "seconds",
};

export const PLATFORM_SETTING_PRESENTATION: Record<
  PlatformSettingKey,
  PlatformSettingPresentation
> = {
  [PLATFORM_SETTING_KEYS.FREE_STUDENT_LIMIT]: {
    label: "Free student limit",
    description: "The number of learner seats granted when a tenant application is approved.",
    unit: "students",
  },
  [PLATFORM_SETTING_KEYS.APPLICATION_RESPONSE_SLA_HOURS]: {
    label: "Tenant application response time",
    description: "The response time promised to applicants in the application email.",
    unit: "hours",
  },
  [PLATFORM_SETTING_KEYS.ORDER_PENDING_TTL_MINUTES]: {
    label: "Pending order expiry",
    description: "A pending order expires after this time.",
    unit: "minutes",
  },
  [PLATFORM_SETTING_KEYS.EXAM_ANSWER_GRACE_SECONDS]: {
    label: "Exam answer grace period",
    description: "How long after an exam ends late answers are still accepted.",
    unit: "seconds",
  },
  [PLATFORM_SETTING_KEYS.AI_QUESTION_GENERATION_ENABLED]: {
    label: "AI question generation",
    description: "Turn AI question generation on or off; when off, new jobs are refused.",
    unit: "",
    isBoolean: true,
  },
  [PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED]: {
    label: "AI exam scoring",
    description: "Turn AI exam scoring on or off; when off, scoring fails and can be retried later.",
    unit: "",
    isBoolean: true,
    offWarning: "Exam attempts cannot be scored by AI until it is turned back on.",
  },
  [PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED]: {
    label: "AI practice scoring",
    description: "Turn AI practice scoring on or off; when off, scoring fails and can be retried later.",
    unit: "",
    isBoolean: true,
    offWarning: "Students' practice answers cannot be scored until it is turned back on.",
  },
  [PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED]: {
    label: "AI chat",
    description: "Turn AI chat on or off; when off, requests get a paused message.",
    unit: "",
    isBoolean: true,
  },
  [PLATFORM_SETTING_KEYS.AI_PICTURE_GENERATION_ENABLED]: {
    label: "AI picture generation",
    description: "Let question generation draw pictures with the picture model; when off, questions use a drawn chart instead.",
    unit: "",
    isBoolean: true,
  },
  [PLATFORM_SETTING_KEYS.GENERATION_IMAGE_MAX_ATTEMPTS]: {
    label: "AI picture attempts",
    description: "Times a Describe Image picture is painted before giving up; a paint failure or an image review refusal each uses one.",
    unit: "attempts",
  },
  [PLATFORM_SETTING_KEYS.GENERATION_IMAGE_FALLBACK_TO_CHART]: {
    label: "Chart when a picture fails",
    description: "When a picture fails every attempt, make the question as a chart at once; when off, you are asked first.",
    unit: "",
    isBoolean: true,
  },
  [PLATFORM_SETTING_KEYS.GENERATION_MAX_ROUNDS_PER_ITEM]: {
    label: "Most write-and-review rounds for one generated question",
    description: "One round is the AI writing the question and reviewing it. The first round is the first write; each later round is a rewrite when the review asks for changes. For example, 8 rounds = 1 first write + 7 rewrites.",
    unit: "rounds",
  },
  [PLATFORM_SETTING_KEYS.PRACTICE_SCORING_RATE_LIMIT_PER_MINUTE]: {
    label: "Practice scoring rate limit",
    description: "The most practice scoring requests allowed per minute.",
    unit: "requests/minute",
  },
  [PLATFORM_SETTING_KEYS.PRACTICE_SCORING_MAX_RETRIES]: {
    label: "Practice scoring retries",
    description: "How many times a failed practice scoring attempt is retried.",
    unit: "retries",
  },
};
export const PLATFORM_SETTINGS_TABS = {
  PARAMETERS: "System parameters",
} as const;

export const PLATFORM_SETTINGS_TEXT = {
  TITLE: "Platform settings",
  DESCRIPTION: "Configure the default policies and operating parameters across the platform.",
  IMPACT_NOTE: "New values apply only to applications approved and notifications sent after you save.",
  APPROX_DAYS: "≈ {value} days",
  APPROX_HOURS: "≈ {value} hours",
  APPROX_MINUTES: "≈ {value} minutes",
  LOADING: "Loading settings...",
  SAVE: "Save changes",
  SAVING: "Saving changes...",
  RESET: "Reset to defaults",
  NO_SETTINGS: "No editable platform settings are available.",
  RETRY: "Retry",
  UNSAVED_COUNT: "You have {count} unsaved changes",
  DISCARD: "Cancel",
  RESET_TITLE: "Reset to default values?",
  RESET_TEXT: "Every parameter will be filled with its default value. Nothing is saved until you press Save changes.",
  RESET_CONFIRM: "Fill defaults",
  CANCEL: "Keep editing",
  DISABLE_TITLE: "Turn off AI features?",
  DISABLE_TEXT: "Saving will switch off the following. It takes effect for everyone on the platform right away.",
  DISABLE_CONFIRM: "Turn off and save",
  ERROR: "Settings could not be loaded or saved.",
  SAVED: "Platform settings saved.",
} as const;

export type PlatformSettingsText = { readonly [K in keyof typeof PLATFORM_SETTINGS_TEXT]: string };

export const ADMIN_APPLICATIONS_TEXT = {
  TITLE: "Tenant applications",
  FILTER_ARIA_LABEL: "Filter applications by status",
  ALL_STATUSES: "All statuses",
  PENDING: "Pending",
  APPROVED: "Approved",
  REJECTED: "Rejected",
  COLUMN_ORGANIZATION: "Organization",
  COLUMN_CONTACT: "Contact",
  COLUMN_TYPE: "Type",
  COLUMN_TAX_CODE: "Tax code",
  COLUMN_STATUS: "Status",
  LOAD_ERROR: "Applications could not be loaded. Try again shortly.",
  RETRY: "Retry",
  TOTAL: "Total applications",
  NEEDS_REVIEW: "Needs review",
  APPROVED_COUNT: "Approved",
  VIEW_DETAILS: "View details",
  LOADING: "Loading applications...",
  EMPTY: "No applications found",
  FILTER_EMPTY: "Try another status filter.",
  EMPTY_VALUE: "—",
} as const;


export const ADMIN_APPLICATION_DETAIL_TEXT = {
  LOADING: "Loading application...",
  NOT_FOUND: "This application was not found or is no longer available.",
  UPDATE_ERROR: "The application could not be updated. Please try again.",
  APPROVED:
    "Application approved. Verify the Host account manually; credentials delivery is not confirmed here.",
  LOAD_ERROR: "Application details could not be loaded.",
  FORBIDDEN: "You do not have permission to view this application.",
  RETRY: "Retry",
  UNCERTAIN: "The result is uncertain. Refresh the application before trying the action again.",
  REFRESH_ERROR:
    "The action result is uncertain and the latest application state could not be loaded. Do not retry yet.",
  REQUESTED_CODE: (code: string) => `Requested code ${code}`,
  DETAILS_TITLE: "Application details",
  REVIEW_TITLE: "Review decision",
  CURRENT_STATUS: "Current status",
  REJECTION_REASON_LABEL: "Rejection reason",
  REJECTION_REASON_PLACEHOLDER: "Explain what must be corrected",
  APPROVING: "Approving...",
  APPROVE: "Approve application",
  REJECTING: "Rejecting...",
  REJECT: "Reject application",
  REJECT_DIALOG_TITLE: "Reject this application?",
  REJECT_DIALOG_DESCRIPTION:
    "The applicant receives this reason by email. Explain what must be corrected.",
  CANCEL: "Cancel",
  ORGANIZATION_NAME: "Organization name",
  SUBMITTED_AT: "Submitted at",
  ORGANIZATION_SECTION: "Organization information",
  REPRESENTATIVE_SECTION: "Representative",
  STATUS_SECTION: "Application status",
  LOOKUP: "Look up",
  RESPONSE_TIME_LEFT: "Time left to respond",
  RESPONSE_OVERDUE: "Overdue by",
  ORGANIZATION_TYPE: "Organization type",
  REQUESTED_TENANT_CODE: "Requested tenant code",
  WORK_EMAIL: "Work email",
  PHONE: "Phone number",
  TAX_CODE: "Tax code",
  REVIEWED_BY: "Reviewed by",
  REVIEWED_AT: "Reviewed at",
  EMPTY_VALUE: "—",
  PROVISIONING_SECTION: "Provisioning upon approval",
  PROVISIONING_SUBTITLE: "Resources and credentials prepared for this tenant.",
  PROVISIONING_PLAN: "Initial plan",
  PROVISIONING_PLAN_VALUE: "Starter (Free tier)",
  PROVISIONING_STUDENTS: "Student limit",
  PROVISIONING_STUDENTS_VALUE: "50 students",
  PROVISIONING_HOST_ADMIN: "Host admin account",
  PROVISIONING_HOST_ADMIN_VALUE: (code: string) => `host.${code}`,
  PROVISIONING_DELIVERY: "Credentials delivery",
  PROVISIONING_DELIVERY_VALUE: "Secure email with temporary password",
  PROVISIONING_URL: "Tenant access URL",
  PROVISIONING_NOTE:
    "Approving provisions the tenant workspace, grants the student quota, and dispatches the activation email immediately.",
  COMPLIANCE_SECTION: "Verification & review checks",
  COMPLIANCE_TAX_CHECK:
    "Verify that the tax code matches the legal entity on the national registry.",
  COMPLIANCE_CODE_CHECK:
    "Requested code is formatted properly and available across active tenants.",
  COMPLIANCE_CONTACT_CHECK:
    "Credentials and onboarding communications will be delivered to the work email.",
  APPROVE_ACTION: "Approve dossier",
  REJECT_ACTION: "Reject",
  SLA_SECTION_TITLE: "Processing progress (SLA)",
  SLA_REMAINING_PREFIX: "Remaining:",
  TIMELINE_SUBMITTED: "Application received",
  TIMELINE_PENDING: "Awaiting admin review",
  TIMELINE_APPROVED: "Application approved",
  TIMELINE_REJECTED: "Application rejected",
  COMPLIANCE_TITLE: "Verification & review",
  COMPLIANCE_CODE_VALID: "Valid tenant identifier format",
  COMPLIANCE_REVIEW_NOTE: "Look up the tax code to cross-check it",
} as const;

export const PLAN_CATALOG_TEXT = {
  TITLE: "Plan catalog",
  ADD: "+ Add plan",
  TOTAL: "Total plans",
  ACTIVE: "Active plans",
  DRAFT: "Draft plans",
  EDIT_TITLE: "Edit plan",
  CREATE_TITLE: "Create plan",
  SECTION_GENERAL: "General",
  SECTION_PRICING: "Pricing & limits",
  PLAN_NAME: "Plan name",
  PLAN_TYPE: "Plan type",
  EXAM_PACKAGE: "Exam package",
  STUDENT_CAPACITY: "Student capacity",
  DESCRIPTION: "Description",
  PRICE: "Price",
  CURRENCY: "Currency",
  DURATION: "Duration (days)",
  STUDENTS_PER_SESSION: "Students per session",
  EXTRA_STUDENT_SLOTS: "Extra student slots",
  MAX_STUDENT_COUNT_HELPER: "Maximum 2,000 students.",
  CURRENCY_HELPER: "Catalog plans use VND. Legacy values are not converted automatically.",
  NAME_MAX_ERROR: "Plan name must be at most 255 characters.",
  DESCRIPTION_MAX_ERROR: "Description must be at most 255 characters.",
  PRICE_ERROR: "Enter a non-negative price with at most 17 integer digits and 2 decimals.",
  INTEGER_ERROR: (max: number) => `Enter a whole number from 1 to ${max}.`,
  STALE_VERSION_TITLE: "This plan changed while you were editing",
  STALE_VERSION_DESCRIPTION:
    "Your form still contains the values you entered. Review the latest server values before deciding what to do.",
  SERVER_VALUES: "Latest server values",
  RELOAD_SERVER: "Reload server values",
  KEEP_MY_CHANGES: "Keep my changes",
  VERSION_LABEL: "Version",
  VERSION: (version: number) => `Version ${version}`,
  SAVE_CHANGES: "Save changes",
  CREATE_DRAFT: "Create draft",
  CANCEL: "Cancel",
  FILTER_ARIA_LABEL: "Filter plans by type",
  ALL: "All",
  CAPACITY_ADD_ONS: "Capacity add-ons",
  TABLE_PLAN: "Plan",
  TABLE_PRICE: "Price",
  TABLE_TYPE: "Type",
  TABLE_TERM: "Term",
  TABLE_CAPACITY: "Capacity",
  TABLE_STATUS: "Status",
  DAYS: (count: number) => `${count} days`,
  PERMANENT: "Permanent",
  SESSION_CAPACITY: (count: number | string) => `${count} / session`,
  EXTRA_STUDENTS: (count: number | string) => `+${count} students`,
  EDIT: "Edit",
  ACTIVATE: "Activate",
  ARCHIVE: "Archive",
  DELETE_DRAFT: "Delete draft",
  DELETE_CONFIRM_TITLE: "Delete this draft?",
  DELETE_CONFIRM_DESCRIPTION:
    "This draft will be removed from the catalog. Audit history is retained, but it cannot be restored from this UI.",
  DELETED_SUCCESS: "Plan draft deleted.",
  DELETE_BLOCKED: "This draft has usage history and cannot be deleted.",
  ARCHIVE_BLOCKED:
    "Archive is blocked while issued codes remain redeemable. Revoke them or wait for expiry.",
  CAPABILITIES_UNAVAILABLE: "Reload to check which cleanup actions are available.",
  ARCHIVE_CONFIRM_TITLE: "Archive this plan?",
  ARCHIVE_CONFIRM_DESCRIPTION:
    "This plan will no longer be available for new purchases. Existing subscriptions and audit history are retained. Retirement cannot be undone from this UI.",
  ARCHIVE_CONFIRM_BUTTON: "Archive plan",
  LOADING: "Loading plans...",
  EMPTY: "No plans found",
  ERROR: "Plans could not be loaded or saved.",
  UPDATED: "Plan updated.",
  CREATED: "Plan draft created.",
  ACTIVATED: "Plan activated.",
  ARCHIVED_SUCCESS: "Plan archived.",
  EMPTY_VALUE: "—",
} as const;

export const LICENSE_CODES_TEXT = {
  TITLE: "License Code",
  INVENTORY_SUBTITLE: "Grant packages to organizations under contract and review issued codes.",
  CREATE_ACTION: "Grant package",
  CONTRACT: "Contract",
  PERIOD: "Package period",
  LOOKUP_ACTION: "Lookup code",
  ISSUE_TITLE: "Create activation code",
  PLAN_LABEL: "Plan",
  PLAN_PLACEHOLDER: "Select active exam package",
  REFRESH_PLANS: "Refresh plans",
  EXPIRY_LABEL: "Code expiry",
  EXPIRY_HELP: (zone: string, utc: string) =>
    `Time zone: ${zone}. UTC: ${utc}. Leave empty for no code expiry.`,
  RETRY_ISSUE: "Recover issuance result",
  NEW_ISSUE: "Start a new issuance",
  NEW_ISSUE_CONFIRM: "Start another issuance?",
  NEW_ISSUE_WARNING:
    "The previous request may already have created a license. Recover its result first. Starting another request can create a second license.",
  UNCERTAIN:
    "The issuance result has not been confirmed. Recover this request before starting another issuance.",
  ISSUE_REJECTED: "This request was rejected. Start a new issuance to correct the input.",
  ISSUE_PENDING: "Confirming the issuance result…",
  REJECTED_NEW_ISSUE: "Clear this rejected request so you can correct the plan or expiry.",
  INVALID_EXPIRY: "Enter a valid future date and time.",
  ISSUE: "Issue code",
  ISSUE_SUCCESS_TITLE: "Code created",
  ISSUE_SUCCESS_DESCRIPTION:
    "The code was created securely. Reveal it only when you are ready to share it.",
  ISSUE_SUCCESS_PLAN: "Package",
  ISSUE_SUCCESS_EXPIRY: "Code expiry",
  ISSUED_AT: "Issued on",
  EXPIRES_AT: "Code expires",
  REDEEMED_AT: "Redeemed on",
  NOT_REDEEMED: "Not redeemed",
  NO_EXPIRY: "No expiry",
  ISSUED_TITLE: "License inventory",
  CODE: "Code",
  PLAN_ID: "Plan",
  RECIPIENT: "Recipient",
  PUBLIC_ID: "Public ID",
  ISSUED: "Issued",
  EXPIRES: "Expires",
  STATUS: "Status",
  REVOKE: "Revoke",
  LOADING: "Loading codes...",
  EMPTY: "No license codes found",
  FILTER_EMPTY: "No codes match these filters.",
  ALL_STATUSES: "All statuses",
  PREVIOUS: "Previous",
  NEXT: "Next",
  TOTAL_CODES: (count: number) => `${count} codes`,
  STALE_DATA: "Showing the last successful page while a refresh is pending.",
  PLAN_LOAD_ERROR: "Plans could not be loaded. Issuance is temporarily unavailable.",
  LOOKUP_TITLE: "Lookup activation code",
  LOOKUP_LABEL: "Activation code",
  LOOKUP: "Lookup",
  LOOKUP_RESULT: "Lookup result",
  LOOKUP_NOT_FOUND: "No matching code was found.",
  REVEAL: "Reveal",
  REVEAL_TITLE: "Reveal license code",
  REVEAL_DESCRIPTION:
    "The bearer is shown locally for up to 60 seconds. Copy is available only after an explicit click.",
  REVEAL_ERROR: "The code could not be revealed. Refresh and try again.",
  CLOSE: "Close",
  COPY: "Copy code",
  COPIED: "Code copied.",
  REVEALED: "Code revealed locally. It is not retained in the page cache.",
  REVOKE_TITLE: "Revoke license code?",
  REVOKE_DESCRIPTION:
    "Review the live subscription impact before confirming. The action cannot be undone.",
  REVOKE_CONFIRM: "Revoke code",
  REVOKE_PREVIEW_LOADING: "Loading the current impact...",
  REVOKE_PREVIEW_ERROR: "The revoke preview could not be loaded. Refresh and try again.",
  REVOKE_PREVIEW_EXPIRED: "This preview expired. A fresh preview is required.",
  REVOKE_IMPACT_CODE_ONLY: "Code only",
  REVOKE_IMPACT_EXAM: "Exam subscription",
  REVOKE_SUBSCRIPTION: "Subscription",
  REVOKE_SCHEDULED: "Scheduled sessions cancelled",
  REVOKE_OPEN: "Open sessions preserved",
  REVOKE_CLOSED: "Closed sessions preserved",
  REVOKE_REASON_HELP: "Give a short audit reason. This reason is retained with the code.",
  REVOKE_ACK_SUBSCRIPTION: "I understand the linked exam subscription will be cancelled.",
  REVOKE_ACK_SCHEDULED:
    "I understand all currently scheduled sessions in this scope will be cancelled.",
  REVOKE_ACK_OPEN_CLOSED: "I understand open and closed sessions will be preserved.",
  REVOKE_SCOPE_CHANGED:
    "The scope changed while you were confirming. Review the refreshed preview and acknowledge it again.",
  REVOKE_PREVIEW_RETRY: "Refresh preview",
  REVOKE_NO_SCHEDULED: "No scheduled sessions",
  REVOKE_EXPIRED_CODE: "Expired codes cannot be revoked.",
  ISSUED_SUCCESS: "Activation code created.",
  RECOVERED_SUCCESS: "Activation code issuance confirmed.",
  REVOKED_SUCCESS: "Activation code revoked.",
  ERROR: "License codes could not be loaded or saved.",
  REVOKE_REASON: "Revoked by platform administrator",
  EMPTY_VALUE: "—",
} as const;
