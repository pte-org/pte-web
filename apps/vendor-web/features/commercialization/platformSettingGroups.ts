import { PLATFORM_SETTING_KEYS } from "./constants";

/**
 * How the platform settings page groups its fields, in the order shown. A setting not listed here (or listed but not
 * returned by the API) is not shown in a group; the order inside a group is the order of its keys.
 */
export const PLATFORM_SETTING_GROUPS = [
  {
    id: "ai",
    tone: "sky",
    title: "AI features",
    description: "Turn each AI capability on or off and limit how often practice answers are scored.",
    keys: [
      PLATFORM_SETTING_KEYS.AI_QUESTION_GENERATION_ENABLED,
      PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED,
      PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED,
      PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED,
      PLATFORM_SETTING_KEYS.AI_PICTURE_GENERATION_ENABLED,
      PLATFORM_SETTING_KEYS.GENERATION_IMAGE_MAX_ATTEMPTS,
      PLATFORM_SETTING_KEYS.GENERATION_IMAGE_FALLBACK_TO_CHART,
      PLATFORM_SETTING_KEYS.GENERATION_MAX_ROUNDS_PER_ITEM,
      PLATFORM_SETTING_KEYS.PRACTICE_SCORING_RATE_LIMIT_PER_MINUTE,
      PLATFORM_SETTING_KEYS.PRACTICE_SCORING_MAX_RETRIES,
    ],
  },
  {
    id: "exams",
    tone: "mint",
    title: "Exams",
    description: "Rules applied while students take an exam.",
    keys: [PLATFORM_SETTING_KEYS.EXAM_ANSWER_GRACE_SECONDS],
  },
  {
    id: "commercial",
    tone: "cream",
    title: "Commercial and approvals",
    description: "Policies used for new tenant applications and orders.",
    keys: [
      PLATFORM_SETTING_KEYS.FREE_STUDENT_LIMIT,
      PLATFORM_SETTING_KEYS.APPLICATION_RESPONSE_SLA_HOURS,
      PLATFORM_SETTING_KEYS.ORDER_PENDING_TTL_MINUTES,
    ],
  },
] as const;

export type PlatformSettingGroup = (typeof PLATFORM_SETTING_GROUPS)[number];
