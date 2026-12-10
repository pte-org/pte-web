import type { TracedLineVerdict } from "@pte/api-client";

interface PromptChangesText {
  title: string;
  aiAssessed: string;
  removed: string;
  verdict: Record<TracedLineVerdict, string>;
  source: Record<"WRITER" | "SHARED" | "REVIEWER", string>;
}

export const PROMPT_CHANGES_TEXT: { vi: PromptChangesText; en: PromptChangesText } = {
  vi: {
    title: "Thay đổi trong prompt này",
    aiAssessed: "AI đánh giá, chỉ để tham khảo",
    removed: "Đã bỏ",
    verdict: { met: "Đạt", notMet: "Chưa đạt", notApplicable: "Không áp dụng", notReported: "AI chưa trả lời" },
    source: { WRITER: "prompt dạng bài", SHARED: "prompt chung", REVIEWER: "tiêu chí duyệt" },
  },
  en: {
    title: "Changes in this prompt",
    aiAssessed: "AI-assessed, for information only",
    removed: "Removed",
    verdict: { met: "Met", notMet: "Not met", notApplicable: "Not applicable", notReported: "Not reported" },
    source: { WRITER: "task prompt", SHARED: "shared prompt", REVIEWER: "review criteria" },
  },
};
