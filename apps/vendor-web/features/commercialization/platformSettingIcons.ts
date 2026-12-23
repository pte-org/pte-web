import {
  ActivityIcon,
  CalculatorIcon,
  ChartBarIcon,
  ClipboardCheckIcon,
  ClockIcon,
  CreditCardIcon,
  HistoryIcon,
  MailIcon,
  MessageSquareTextIcon,
  ShapesIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TrendUpIcon,
  UsersIcon,
} from "@pte/ui";
import { PLATFORM_SETTING_KEYS, type PlatformSettingKey } from "./constants";

export const PLATFORM_SETTING_ICONS: Readonly<Partial<Record<string, typeof ClockIcon>>> = {
  [PLATFORM_SETTING_KEYS.AI_QUESTION_GENERATION_ENABLED]: SparklesIcon,
  [PLATFORM_SETTING_KEYS.AI_EXAM_SCORING_ENABLED]: ClipboardCheckIcon,
  [PLATFORM_SETTING_KEYS.AI_PRACTICE_SCORING_ENABLED]: CalculatorIcon,
  [PLATFORM_SETTING_KEYS.AI_CHAT_ENABLED]: MessageSquareTextIcon,
  [PLATFORM_SETTING_KEYS.AI_PICTURE_GENERATION_ENABLED]: ShapesIcon,
  [PLATFORM_SETTING_KEYS.GENERATION_IMAGE_MAX_ATTEMPTS]: SlidersHorizontalIcon,
  [PLATFORM_SETTING_KEYS.GENERATION_IMAGE_FALLBACK_TO_CHART]: ChartBarIcon,
  [PLATFORM_SETTING_KEYS.GENERATION_MAX_ROUNDS_PER_ITEM]: TrendUpIcon,
  [PLATFORM_SETTING_KEYS.PRACTICE_SCORING_RATE_LIMIT_PER_MINUTE]: ActivityIcon,
  [PLATFORM_SETTING_KEYS.PRACTICE_SCORING_MAX_RETRIES]: HistoryIcon,
  [PLATFORM_SETTING_KEYS.EXAM_ANSWER_GRACE_SECONDS]: ClockIcon,
  [PLATFORM_SETTING_KEYS.FREE_STUDENT_LIMIT]: UsersIcon,
  [PLATFORM_SETTING_KEYS.APPLICATION_RESPONSE_SLA_HOURS]: MailIcon,
  [PLATFORM_SETTING_KEYS.ORDER_PENDING_TTL_MINUTES]: CreditCardIcon,
} satisfies Record<PlatformSettingKey, typeof ClockIcon>;
