import type { AiFeature, AiProviderKind } from "@pte/api-client";

export const AI_CONFIG_QUERY_KEY = ["ai-admin", "config"] as const;
export const AI_PROVIDERS_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "providers"] as const;
export const AI_FEATURES_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "features"] as const;
export const AI_SETTINGS_QUERY_KEY = [...AI_CONFIG_QUERY_KEY, "settings"] as const;

export const CHAT_DAILY_LIMIT_KEY = "chat_daily_limit";
export const PRACTICE_SPEECH_AZURE_KEY = "ai_practice_speech_azure";
export const CHAT_DAILY_LIMIT_MIN = 0;
export const CHAT_DAILY_LIMIT_MAX = 1000;
/** Allowed model names, the same rule the server applies. */
export const MODEL_NAME_PATTERN = /^[A-Za-z0-9._:/@+-]{1,100}$/;

export const AI_PROVIDER_KINDS: readonly AiProviderKind[] = ["OPENAI_COMPATIBLE", "AZURE_SPEECH", "KOKORO"];

/** The provider kind a feature can use; the backup slots are OpenAI-compatible. */
export const requiredKind = (feature: AiFeature): AiProviderKind =>
  feature === "SPEECH_SYNTHESIS" ? "KOKORO" : feature === "SCORING_AUDIO" ? "AZURE_SPEECH" : "OPENAI_COMPATIBLE";

/** Kokoro has one voice engine and Azure has no model to pick, so those rows take a provider only. */
export const takesModel = (feature: AiFeature): boolean => requiredKind(feature) === "OPENAI_COMPATIBLE";

export type AiSectionId = "generation" | "speech" | "chat" | "scoring";

export interface AiSection {
  id: AiSectionId;
  features: readonly AiFeature[];
}

/** The feature cards of the overview, in the order shown. */
export const AI_SECTIONS: readonly AiSection[] = [
  { id: "generation", features: ["GENERATION_GENERATOR", "GENERATION_REVIEWER", "GENERATION_PICTURE"] },
  { id: "speech", features: ["SPEECH_SYNTHESIS"] },
  { id: "chat", features: ["CHAT"] },
  { id: "scoring", features: ["SCORING_TEXT", "SCORING_AUDIO"] },
];

const EN = {
  SECTION_generation: "AI question generation",
  SECTION_speech: "AI question audio",
  SECTION_chat: "AI chatbot",
  SECTION_scoring: "AI scoring",
  SECTION_backup: "AI backup",
  SECTION_providers: "Providers",
  FEATURE_GENERATION_GENERATOR: "Generator",
  FEATURE_GENERATION_REVIEWER: "Reviewer",
  FEATURE_GENERATION_PICTURE: "Pictures",
  FEATURE_SPEECH_SYNTHESIS: "Voice (Kokoro)",
  FEATURE_CHAT: "Chatbot",
  FEATURE_SCORING_TEXT: "Content scoring",
  FEATURE_SCORING_AUDIO: "Pronunciation (Azure)",
  FEATURE_BACKUP_TEXT: "Backup text model",
  FEATURE_BACKUP_PICTURE: "Backup picture model",
  KIND_OPENAI_COMPATIBLE: "OpenAI-compatible",
  KIND_AZURE_SPEECH: "Azure Speech",
  KIND_KOKORO: "Kokoro",
  PROVIDER: "Provider",
  MODEL: "Model",
  NOT_SET: "Not set",
  PICTURE_HINT: "Uses the generator's provider.",
  OUTCOME_OK: "Last call worked",
  OUTCOME_FALLBACK_USED: "Last call was answered by the backup",
  OUTCOME_FAILED: "Last call failed",
  OUTCOME_NONE: "No call since the server started",
  BACKUP_ACTIVE: "Backup: {name} · {model}",
  BACKUP_SAME_AS_MAIN: "Backup is the same as the main model, so it is not used",
  BACKUP_DESCRIPTION: "One backup answers for every OpenAI-compatible feature when its own provider fails.",
  BACKUP_SAME_WARNING: "Some features already use this provider and model, so the backup does not cover them.",
  TEXT_MODEL: "Text model",
  PICTURE_MODEL: "Picture model",
  CHAT_DAILY_LIMIT: "Messages per student per day",
  CHAT_DAILY_LIMIT_ZERO: "No limit",
  PRACTICE_SPEECH: "Practice speaking is heard by",
  PRACTICE_SPEECH_AZURE: "Azure pronunciation",
  PRACTICE_SPEECH_MODEL: "The scoring model",
  PRACTICE_SPEECH_HINT: "Change it on the Settings page.",
  EDIT: "Edit",
  SAVE: "Save",
  CANCEL: "Cancel",
  SAVED: "Saved. New calls use it at once.",
  SAVE_ERROR: "Could not save.",
  LOAD_ERROR: "Could not load the AI configuration.",
  RETRY: "Retry",
  LOADING: "Loading…",
  LIMIT_INVALID: "Enter a whole number from {min} to {max}.",
  MODEL_INVALID: "Letters, digits and . _ : / @ + - only.",
  ADD_PROVIDER: "Add provider",
  EDIT_PROVIDER: "Edit provider",
  DELETE: "Delete",
  DELETE_CONFIRM: "Delete {name}?",
  DELETED: "Provider deleted.",
  IN_USE: "Used by {count} features",
  UNUSED: "Not used",
  NAME: "Name",
  KIND: "Type",
  BASE_URL: "Address (https)",
  REGION: "Azure region",
  API_KEY: "API key",
  API_KEY_KEEP: "Leave empty to keep the key ending in {last4}",
  API_KEY_NONE: "No key stored",
  TEST_MODEL: "Model to test with",
  TEST: "Test connection",
  TEST_OK: "Connected in {ms} ms ({model})",
  TEST_FAILED: "Test failed: {reason}",
  PASSWORD: "Your password",
  PASSWORD_HINT: "Needed to store a new address, region or key. The connection is tested before saving.",
} as const;

export type AiConfigCopy = { readonly [K in keyof typeof EN]: string };

const VI: AiConfigCopy = {
  SECTION_generation: "AI sinh đề",
  SECTION_speech: "AI đọc đề",
  SECTION_chat: "AI chatbot",
  SECTION_scoring: "AI chấm điểm",
  SECTION_backup: "AI dự phòng",
  SECTION_providers: "Nhà cung cấp",
  FEATURE_GENERATION_GENERATOR: "Model sinh đề",
  FEATURE_GENERATION_REVIEWER: "Model đánh giá",
  FEATURE_GENERATION_PICTURE: "Model sinh ảnh",
  FEATURE_SPEECH_SYNTHESIS: "Giọng đọc (Kokoro)",
  FEATURE_CHAT: "Chatbot",
  FEATURE_SCORING_TEXT: "Chấm nội dung",
  FEATURE_SCORING_AUDIO: "Chấm phát âm (Azure)",
  FEATURE_BACKUP_TEXT: "Model văn bản dự phòng",
  FEATURE_BACKUP_PICTURE: "Model ảnh dự phòng",
  KIND_OPENAI_COMPATIBLE: "Tương thích OpenAI",
  KIND_AZURE_SPEECH: "Azure Speech",
  KIND_KOKORO: "Kokoro",
  PROVIDER: "Nhà cung cấp",
  MODEL: "Model",
  NOT_SET: "Chưa cấu hình",
  PICTURE_HINT: "Dùng chung nhà cung cấp với model sinh đề.",
  OUTCOME_OK: "Lần gọi gần nhất thành công",
  OUTCOME_FALLBACK_USED: "Lần gọi gần nhất do dự phòng trả lời",
  OUTCOME_FAILED: "Lần gọi gần nhất bị lỗi",
  OUTCOME_NONE: "Chưa có lần gọi nào từ khi máy chủ khởi động",
  BACKUP_ACTIVE: "Dự phòng: {name} · {model}",
  BACKUP_SAME_AS_MAIN: "Dự phòng trùng với model chính nên không được dùng",
  BACKUP_DESCRIPTION: "Một bộ dự phòng trả lời thay cho mọi tính năng tương thích OpenAI khi nhà cung cấp chính lỗi.",
  BACKUP_SAME_WARNING: "Một số tính năng đang dùng đúng nhà cung cấp và model này, nên dự phòng không che cho chúng.",
  TEXT_MODEL: "Model văn bản",
  PICTURE_MODEL: "Model sinh ảnh",
  CHAT_DAILY_LIMIT: "Số tin nhắn mỗi học viên mỗi ngày",
  CHAT_DAILY_LIMIT_ZERO: "Không giới hạn",
  PRACTICE_SPEECH: "Bài nói luyện tập do ai nghe",
  PRACTICE_SPEECH_AZURE: "Azure chấm phát âm",
  PRACTICE_SPEECH_MODEL: "Model chấm điểm",
  PRACTICE_SPEECH_HINT: "Đổi ở trang Cài đặt.",
  EDIT: "Chỉnh sửa",
  SAVE: "Lưu",
  CANCEL: "Hủy",
  SAVED: "Đã lưu. Các lần gọi mới dùng ngay.",
  SAVE_ERROR: "Không lưu được.",
  LOAD_ERROR: "Không tải được cấu hình AI.",
  RETRY: "Thử lại",
  LOADING: "Đang tải…",
  LIMIT_INVALID: "Nhập số nguyên từ {min} đến {max}.",
  MODEL_INVALID: "Chỉ dùng chữ, số và . _ : / @ + -",
  ADD_PROVIDER: "Thêm nhà cung cấp",
  EDIT_PROVIDER: "Sửa nhà cung cấp",
  DELETE: "Xóa",
  DELETE_CONFIRM: "Xóa {name}?",
  DELETED: "Đã xóa nhà cung cấp.",
  IN_USE: "Đang dùng cho {count} tính năng",
  UNUSED: "Chưa dùng",
  NAME: "Tên",
  KIND: "Loại",
  BASE_URL: "Địa chỉ (https)",
  REGION: "Vùng Azure",
  API_KEY: "API key",
  API_KEY_KEEP: "Để trống để giữ key kết thúc bằng {last4}",
  API_KEY_NONE: "Chưa lưu key",
  TEST_MODEL: "Model dùng để thử",
  TEST: "Thử kết nối",
  TEST_OK: "Kết nối được trong {ms} ms ({model})",
  TEST_FAILED: "Thử thất bại: {reason}",
  PASSWORD: "Mật khẩu của bạn",
  PASSWORD_HINT: "Cần khi lưu địa chỉ, vùng hoặc key mới. Hệ thống thử kết nối trước khi lưu.",
};

export const AI_CONFIG_COPY: Record<"en" | "vi", AiConfigCopy> = { en: EN, vi: VI };

const PROBE_REASONS: Record<"en" | "vi", Record<string, string>> = {
  en: {
    UNAUTHORIZED: "the key was refused",
    MODEL_NOT_FOUND: "the model does not exist",
    UNREACHABLE: "the address could not be reached",
    ADDRESS_REFUSED: "this address is not allowed",
    UNAVAILABLE: "the service is unavailable",
    EMPTY_RESPONSE: "the service answered nothing",
    REJECTED: "the service rejected the request",
  },
  vi: {
    UNAUTHORIZED: "key bị từ chối",
    MODEL_NOT_FOUND: "model không tồn tại",
    UNREACHABLE: "không kết nối được địa chỉ",
    ADDRESS_REFUSED: "địa chỉ này không được phép",
    UNAVAILABLE: "dịch vụ không khả dụng",
    EMPTY_RESPONSE: "dịch vụ không trả nội dung",
    REJECTED: "dịch vụ từ chối yêu cầu",
  },
};

export const probeReason = (locale: "en" | "vi", code: string | null): string =>
  (code && PROBE_REASONS[locale][code]) || (code ?? "");

export const fill = (template: string, values: Record<string, string | number>): string =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template);
