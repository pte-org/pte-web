import type { AiScoreStatus } from "@pte/api-client";

/** An AI and a manual score this far apart (on 0–100) deserve a second look. */
export const AI_MANUAL_GAP_THRESHOLD = 20;

export const AI_SCORE_TEXT = {
  LABEL: "AI ước lượng",
  DISCLAIMER: "Điểm do AI ước lượng, chỉ để tham khảo. Điểm công bố do host chọn nguồn điểm.",
  CRITERIA_TITLE: "Tiêu chí",
  FEEDBACK_TITLE: "Nhận xét",
  TRANSCRIPT_TITLE: "Bản ghi lời nói",
  FAILURE_TITLE: "AI chấm lỗi",
  FAILURE_REASON: (code: string) => `Mã lý do: ${code}`,
  NO_SCORE: "Chưa có điểm AI",
} as const;

/** Readable wording for the backend's AiFailureReason codes; an unknown code falls back to a generic line. */
export const AI_FAILURE_REASON_LABELS: Readonly<Record<string, string>> = {
  AI_DISABLED: "AI chấm điểm đang được quản trị viên tắt. Bật lại rồi bấm Chấm lại.",
  PROVIDER_RATE_LIMITED: "Nhà cung cấp AI đang giới hạn lượt gọi. Thử chấm lại sau ít phút.",
  PROVIDER_UNAVAILABLE: "Nhà cung cấp AI tạm thời không phản hồi. Thử chấm lại sau.",
  PROVIDER_TIMEOUT: "AI phản hồi quá lâu. Thử chấm lại.",
  PROVIDER_NETWORK_ERROR: "Lỗi kết nối tới nhà cung cấp AI. Thử chấm lại.",
  PROVIDER_AUTH_FAILED: "Khóa truy cập AI không hợp lệ. Liên hệ quản trị viên nền tảng.",
  PROVIDER_BAD_REQUEST: "Nhà cung cấp AI từ chối yêu cầu chấm bài này.",
  PROVIDER_RESPONSE_INVALID: "AI trả về kết quả không đọc được. Thử chấm lại.",
  PROVIDER_CONTENT_BLOCKED: "Nhà cung cấp AI chặn nội dung bài làm này.",
  AUDIO_UNSUPPORTED: "Định dạng ghi âm không được hỗ trợ.",
  AUDIO_TOO_LONG: "Bản ghi âm dài quá giới hạn chấm của AI.",
  INTERNAL_ERROR: "Lỗi hệ thống khi chấm. Thử chấm lại.",
};

export const AI_FAILURE_REASON_FALLBACK = "Không rõ nguyên nhân. Thử chấm lại.";

export const AI_SCORE_STATUS_LABELS: Record<AiScoreStatus, string> = {
  PENDING: "Chờ AI chấm",
  SCORING: "AI đang chấm",
  FAILED: "AI chấm lỗi",
  SCORED: "AI đã chấm",
};

export const AI_SCORE_STATUS_VARIANT: Record<
  AiScoreStatus,
  "neutral" | "info" | "danger" | "success"
> = {
  PENDING: "neutral",
  SCORING: "info",
  FAILED: "danger",
  SCORED: "success",
};

/** Table row highlight for answers whose AI and manual scores differ a lot. */
export const AI_GAP_ROW_CLASS = "bg-[var(--cream-tint)]";
