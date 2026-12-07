/**
 * The server sends a template's validation failure as English reasons joined by "; ". This words each reason in the
 * page language, naming the task types and parts, so an author sees what to fix instead of "not ready yet".
 */
export type TemplateLocale = "vi" | "en";

interface Wording {
  vi: (detail: string) => string;
  en: (detail: string) => string;
}

const PART_NAMES: Record<string, { vi: string; en: string }> = {
  reading: { vi: "Đọc", en: "Reading" },
  listening: { vi: "Nghe", en: "Listening" },
  "speaking and writing": { vi: "Nói & Viết", en: "Speaking & Writing" },
  SPEAKING: { vi: "Nói", en: "Speaking" },
  WRITING: { vi: "Viết", en: "Writing" },
  READING: { vi: "Đọc", en: "Reading" },
  LISTENING: { vi: "Nghe", en: "Listening" },
};

/** "REPEAT_SENTENCE" -> "Repeat Sentence"; anything else is kept as sent. */
export function taskTypeLabel(key: string): string {
  const trimmed = key.trim();
  if (!/^[A-Z0-9_]+$/.test(trimmed)) return trimmed;
  return trimmed
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

/** "[A, B]" or "A, B" -> "A label, B label". */
const taskTypeList = (detail: string): string =>
  detail
    .replace(/^\[|\]$/g, "")
    .split(",")
    .map((key) => key.trim())
    .filter(Boolean)
    .map(taskTypeLabel)
    .join(", ");

const partList = (detail: string, locale: TemplateLocale): string =>
  detail
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => PART_NAMES[part]?.[locale] ?? part)
    .join(", ");

const RULES: readonly { pattern: RegExp; wording: (locale: TemplateLocale) => Wording }[] = [
  {
    pattern: /^Missing required task types: (.+)$/,
    wording: () => ({
      vi: (d) => `Thiếu dạng bài bắt buộc: ${taskTypeList(d)}.`,
      en: (d) => `Missing required task types: ${taskTypeList(d)}.`,
    }),
  },
  {
    pattern: /^A default template must contain every active task type\. Missing: (.+)$/,
    wording: () => ({
      vi: (d) => `Ma trận mặc định phải có mọi dạng bài đang hoạt động. Còn thiếu: ${taskTypeList(d)}.`,
      en: (d) => `A default template must include every active task type. Missing: ${taskTypeList(d)}.`,
    }),
  },
  {
    pattern: /^Template contains an unknown or inactive task type: (.+)$/,
    wording: () => ({
      vi: (d) => `Dạng bài đã ngừng sử dụng hoặc không còn hợp lệ: ${taskTypeList(d)}. Hãy bỏ dạng bài này hoặc kích hoạt lại nó.`,
      en: (d) => `This task type is retired or no longer valid: ${taskTypeList(d)}. Remove it or reactivate it.`,
    }),
  },
  {
    pattern: /^Set the time of the whole part before activating; it has questions but no time: (.+)$/,
    wording: (locale) => ({
      vi: (d) => `Chưa đặt thời lượng cho phần: ${partList(d, locale)}. Nhập số phút ở mục Thời lượng bài thi.`,
      en: (d) => `No time set for: ${partList(d, locale)}. Enter the minutes under Exam duration.`,
    }),
  },
  {
    pattern: /^Skill weight column must total exactly 100 for (\w+) \(current total: ([\d.]+)\)?$/,
    wording: () => ({ vi: (d) => d, en: (d) => d }),
  },
  {
    pattern: /^Not enough approved questions are available for task type: (.+)$/,
    wording: () => ({
      vi: (d) => `Ngân hàng chưa đủ câu đã duyệt cho: ${questionShortage(d, "vi")}.`,
      en: (d) => `Not enough approved questions for: ${questionShortage(d, "en")}.`,
    }),
  },
  {
    pattern: /^No combination of question counts fits the time frame: (.+)$/,
    wording: () => ({
      vi: (d) => `Số câu đã chọn không vừa khung thời gian: ${d}.`,
      en: (d) => `The question counts do not fit the time frame: ${d}.`,
    }),
  },
  {
    pattern: /^Duplicate task types: (.+)$/,
    wording: () => ({
      vi: (d) => `Dạng bài bị trùng: ${taskTypeList(d)}.`,
      en: (d) => `Duplicate task types: ${taskTypeList(d)}.`,
    }),
  },
  {
    pattern: /^minCount\/maxCount invalid for task type (.+)$/,
    wording: () => ({
      vi: (d) => `Số câu tối thiểu/tối đa không hợp lệ: ${taskTypeList(d)}.`,
      en: (d) => `Invalid minimum/maximum count for: ${taskTypeList(d)}.`,
    }),
  },
  {
    pattern: /^A template needs at least one item$/,
    wording: () => ({ vi: () => "Ma trận cần ít nhất một dạng bài.", en: () => "A template needs at least one task type." }),
  },
];

/** "WRITE_ESSAY (required 2, available 0)" -> "Write Essay (cần 2, có 0)". */
function questionShortage(detail: string, locale: TemplateLocale): string {
  const match = detail.match(/^(\S+) \(required (\d+), available (\d+)\)$/);
  if (!match) return taskTypeLabel(detail);
  const [, key, required, available] = match;
  return locale === "vi"
    ? `${taskTypeLabel(key)} (cần ${required}, có ${available})`
    : `${taskTypeLabel(key)} (needs ${required}, has ${available})`;
}

function skillWeight(skill: string, total: string, locale: TemplateLocale): string {
  const name = PART_NAMES[skill]?.[locale] ?? skill;
  return locale === "vi"
    ? `Cột trọng số ${name} phải cộng đúng 100 (hiện ${total}).`
    : `The ${name} weight column must total exactly 100 (now ${total}).`;
}

/**
 * Each recognised reason, worded in the page language; null when none is recognised, so the caller keeps its own
 * fallback rather than showing raw server text.
 */
export function describeTemplateValidation(message: string | undefined, locale: TemplateLocale): string | null {
  if (!message) return null;
  // Reasons are joined by "; ", but the part-time reason has its own "; " inside, so split only before a reason start.
  const reasons = message
    .split(/;\s+(?=[A-Z])/)
    .map((reason) => reason.trim())
    .filter(Boolean)
    .flatMap((reason) => {
      for (const rule of RULES) {
        const match = reason.match(rule.pattern);
        if (!match) continue;
        if (rule.pattern.source.startsWith("^Skill weight")) return [skillWeight(match[1], match[2] ?? "?", locale)];
        return [rule.wording(locale)[locale](match[1] ?? "")];
      }
      return [];
    });
  return reasons.length > 0 ? reasons.join(" ") : null;
}
