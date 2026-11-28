/** Text of the AI score detail shown to the Host and the assigned Examiner. */
export const AI_SCORE_EN = {
  label: "AI estimate",
  disclaimer: "The score is an AI estimate, for reference only. The published score depends on the score source the Host chooses.",
  criteriaTitle: "Criteria",
  feedbackTitle: "Feedback",
  transcriptTitle: "Speech transcript",
  failureTitle: "AI scoring failed",
  failureReasonUnknown: "Unknown cause. Try scoring again.",
  noScore: "No AI score yet",
  statusPending: "Waiting for AI",
  statusScoring: "AI is scoring",
  statusFailed: "AI scoring failed",
  statusScored: "AI scored",
} as const;

export type AiScoreMessageKey = keyof typeof AI_SCORE_EN;
export type AiScoreMessages = Record<AiScoreMessageKey, string>;

export const AI_SCORE_VI: AiScoreMessages = {
  label: "AI ước lượng",
  disclaimer: "Điểm do AI ước lượng, chỉ để tham khảo. Điểm công bố do host chọn nguồn điểm.",
  criteriaTitle: "Tiêu chí",
  feedbackTitle: "Nhận xét",
  transcriptTitle: "Bản ghi lời nói",
  failureTitle: "AI chấm lỗi",
  failureReasonUnknown: "Không rõ nguyên nhân. Thử chấm lại.",
  noScore: "Chưa có điểm AI",
  statusPending: "Chờ AI chấm",
  statusScoring: "AI đang chấm",
  statusFailed: "AI chấm lỗi",
  statusScored: "AI đã chấm",
};

/** Readable wording for the backend's AiFailureReason codes; an unknown code uses `failureReasonUnknown`. */
export const AI_FAILURE_REASONS_EN: Readonly<Record<string, string>> = {
  AI_DISABLED: "AI scoring is switched off by the platform admin. Switch it back on, then press Rescore.",
  PROVIDER_RATE_LIMITED: "The AI provider is limiting requests. Try rescoring in a few minutes.",
  PROVIDER_UNAVAILABLE: "The AI provider is not responding right now. Try rescoring later.",
  PROVIDER_TIMEOUT: "The AI took too long to answer. Try rescoring.",
  PROVIDER_NETWORK_ERROR: "Could not reach the AI provider. Try rescoring.",
  PROVIDER_AUTH_FAILED: "The AI access key is not valid. Contact the platform admin.",
  PROVIDER_BAD_REQUEST: "The AI provider refused to score this answer.",
  PROVIDER_RESPONSE_INVALID: "The AI returned a result that could not be read. Try rescoring.",
  PROVIDER_CONTENT_BLOCKED: "The AI provider blocked the content of this answer.",
  AUDIO_UNSUPPORTED: "The recording format is not supported.",
  AUDIO_TOO_LONG: "The recording is longer than the AI can score.",
  INTERNAL_ERROR: "A system error stopped the scoring. Try rescoring.",
};

export const AI_FAILURE_REASONS_VI: Readonly<Record<string, string>> = {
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
