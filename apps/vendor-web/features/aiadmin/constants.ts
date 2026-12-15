export const AI_ADMIN_BASE_PATH = "/admin/ai";
export const AI_PROMPTS_PATH = "/admin/ai/prompts";
export const AI_ADMIN_QUERY_KEY = ["ai-admin"] as const;

/** Look-back windows offered on the generation page, in days. */
export const DEFAULT_STATS_WINDOW_DAYS = 30;
/** How many of the latest jobs the generation page lists. */
export const RECENT_JOB_COUNT = 100;
/** One page of the batch history, and how often it refreshes while a shown batch is still open. */
/** How many recent batches the history loads; it is filtered, sorted and paged in the browser. */
export const BATCH_HISTORY_FETCH_SIZE = 100;
/** Rows per page of the batch history table. */
export const BATCH_HISTORY_PAGE_SIZE = 10;
export const BATCH_HISTORY_POLL_MS = 10_000;
/** A batch opened from the AI overview stays under it, so the breadcrumb leads back to the overview. */
export const aiBatchDetailHref = (batchId: string): string => `/admin/ai/batches/${batchId}`;

const FAILURE_LABELS_EN: Record<string, string> = {
  GENERATION_PROVIDER_AUTH: "AI service rejected the key",
  GENERATION_PROVIDER_UNAVAILABLE: "AI service unavailable or timed out",
  GENERATION_PROVIDER_REJECTED: "AI service rejected the request",
  GENERATION_EMPTY_RESPONSE: "AI service returned nothing",
  GENERATION_AI_PROVIDER_UNAVAILABLE: "AI service unavailable",
  GENERATION_AI_PROVIDER_FAILED: "AI service failed",
  GENERATION_ITEMBANK_REJECTED: "Question bank refused the question",
  GENERATION_DUPLICATE_CONTENT: "Duplicate of an existing question",
  GENERATION_CALL_BUDGET_EXCEEDED: "Call budget for one question used up",
  GENERATION_SCHEMA_INVALID: "Output was not the expected structure",
  GENERATION_VALIDATION_FAILED: "Draft broke the structural rules",
  GENERATION_REVIEW_FAILED: "Reviewer rejected the draft",
  GENERATION_IMAGE_REVIEW_FAILED: "Reviewer rejected the chart image",
  GENERATION_REVIEW_PARSING_FAILED: "Reviewer answer could not be read",
  GENERATION_NO_GENERATOR: "No generator for this task type",
  GENERATION_INTERNAL_ERROR: "Internal error",
  GENERATION_REQUESTER_NOT_ALLOWED: "Requester no longer allowed",
  GENERATION_AUDIO_DURATION_OUT_OF_RANGE: "Audio length outside the allowed range",
  GENERATION_MEDIA_FAILED: "Audio or image could not be produced or stored",
};

const FAILURE_LABELS_VI: Record<string, string> = {
  GENERATION_PROVIDER_AUTH: "Dịch vụ AI từ chối key",
  GENERATION_PROVIDER_UNAVAILABLE: "Dịch vụ AI không phản hồi hoặc quá thời gian",
  GENERATION_PROVIDER_REJECTED: "Dịch vụ AI từ chối yêu cầu",
  GENERATION_EMPTY_RESPONSE: "Dịch vụ AI không trả nội dung",
  GENERATION_AI_PROVIDER_UNAVAILABLE: "Dịch vụ AI không khả dụng",
  GENERATION_AI_PROVIDER_FAILED: "Dịch vụ AI bị lỗi",
  GENERATION_ITEMBANK_REJECTED: "Ngân hàng đề từ chối câu hỏi",
  GENERATION_DUPLICATE_CONTENT: "Trùng với câu hỏi đã có",
  GENERATION_CALL_BUDGET_EXCEEDED: "Hết số lần gọi cho một câu hỏi",
  GENERATION_SCHEMA_INVALID: "Kết quả không đúng cấu trúc",
  GENERATION_VALIDATION_FAILED: "Bản nháp vi phạm luật cấu trúc",
  GENERATION_REVIEW_FAILED: "Reviewer từ chối bản nháp",
  GENERATION_IMAGE_REVIEW_FAILED: "Reviewer từ chối ảnh biểu đồ",
  GENERATION_REVIEW_PARSING_FAILED: "Không đọc được phản hồi của Reviewer",
  GENERATION_NO_GENERATOR: "Chưa có bộ sinh cho dạng bài này",
  GENERATION_INTERNAL_ERROR: "Lỗi nội bộ",
  GENERATION_REQUESTER_NOT_ALLOWED: "Người yêu cầu không còn quyền",
  GENERATION_AUDIO_DURATION_OUT_OF_RANGE: "Độ dài audio ngoài khoảng cho phép",
  GENERATION_MEDIA_FAILED: "Không tạo hoặc lưu được audio/ảnh",
};

export const FAILURE_LABELS = { en: FAILURE_LABELS_EN, vi: FAILURE_LABELS_VI } as const;

export const AI_ADMIN_COPY = {
  en: {
    OVERVIEW_TITLE: "AI overview",
    OVERVIEW_DESCRIPTION: "AI service connection, the prompt version in use and the operating limits.",
    TAB_OVERVIEW: "Overview",
    TAB_GENERATION: "Question generation",
    TAB_CHAT: "Chatbot usage",
    TABS_ARIA_LABEL: "AI sections",
    STATUS_PANEL: "Question generation",
    ENABLED: "Enabled",
    DISABLED: "Disabled",
    PROMPT_VERSION: "Prompt version",
    TASK_TYPES: "Task types offered",
    TASK_TYPES_VALUE: "{count} task types",
    PROMPT_VERSION_VALUE: "Version {version}",
    UNLIMITED: "Unlimited",
    UNIT_QUESTIONS: "{count} questions",
    USED_TODAY: "Used today: {count}",
    USED_OF_LIMIT: "Used today out of the daily limit",
    UNIT_LANES: "{count} lanes",
    UNIT_CALLS: "{count} calls",
    UNIT_HOURS: "{count} hours",
    KEEP_PAUSED: "Never",
    LIMITS_PANEL: "Limits",
    MAX_PER_USER_DAY: "Per admin per day",
    MAX_PER_DAY: "Whole platform per day",
    MAX_JOBS: "Platform concurrency",
    MAX_JOBS_PER_BATCH: "Concurrency per batch",
    MAX_CALLS: "AI calls per question",
    PAUSED_EXPIRY: "Cancel a paused batch after",
    LIMIT_EDIT: "Edit",
    LIMIT_EXIT: "Exit",
    LIMIT_SAVE: "Save",
    LIMIT_SAVED: "The limits were saved. They apply to jobs started from now on.",
    LIMIT_INVALID: "Enter a whole number from {min} to {max}.",
    LIMIT_USER_ABOVE_GLOBAL: "Not above the platform's daily limit ({ceiling}).",
    LIMIT_BATCH_ABOVE_PLATFORM: "Not above the platform concurrency ({ceiling}).",
    LIMIT_ERROR: "The limits could not be saved. Please try again.",
    MAX_JOBS_HINT: "Generation jobs running at once across the platform. Set it to what the AI provider's rate limit allows.",
    MAX_JOBS_PER_BATCH_HINT: "Jobs of one batch running at once; each row is cut into that many jobs. When several batches run, free lanes are shared out evenly.",
    MAX_CALLS_HINT: "Writing, review and media all count. When a question runs out, it stops rewriting.",
    PAUSED_EXPIRY_HINT: "A paused batch is cancelled after this many hours (0 = never); batches already paused follow the new value.",
    LOAD_ERROR_TITLE: "Could not load the AI settings",
    LOAD_ERROR_RETRY: "Try again",
    LOADING: "Loading",
    GENERATION_TITLE: "AI question generation",
    DATE_RANGE: "Date range",
    FILTER_DATE_RANGE: "Filter by the day the job was created",
    PRESET_TODAY: "Today",
    PRESET_LAST7: "7 days",
    PRESET_LAST30: "30 days",
    PRESET_THIS_MONTH: "This month",
    SAVED: "Saved as draft",
    FAILED: "Failed",
    ITEMS: "Questions made",
    ITEMS_DETAIL: "{saved} saved as drafts",
    FAILED_RATE: "Failed",
    FAILED_DETAIL: "{count}/{total} questions",
    TOKENS: "Tokens (in / out)",
    TOKENS_DETAIL: "{total} tokens in total · {calls} AI calls",
    BY_TASK_TYPE: "By task type",
    TASK_TYPE: "Task type",
    FAILURES_PANEL: "Why items failed",
    FAILURE: "Reason",
    COUNT: "Items",
    NO_FAILURES: "No failures in this period.",
    NO_DATA_TITLE: "Nothing generated in this period",
    NO_DATA_DESCRIPTION: "Create questions with AI from the question bank to see results here.",
    RECENT_JOBS: "Latest jobs",
    JOB_TYPE: "Task type",
    JOB_LEVEL: "Level",
    JOB_RESULT: "Result",
    JOB_STATUS: "Status",
    JOB_WHEN: "Created",
    JOB_SEARCH: "Search by task type, level or date",
    FILTER_ALL_TYPES: "All task types",
    FILTER_ALL_STATUSES: "All statuses",
    FILTER_ALL_REASONS: "All failure reasons",
    NO_JOBS: "No jobs yet.",
    JOB_BATCH: "Batch #{seq}",
    JOB_BATCH_TITLE: "Open the batch this job belongs to",
    BATCH_HISTORY: "Batch history",
    BATCH_POOL: "Pool",
    BATCH_CONTENT: "Content",
    BATCH_CONTENT_VALUE: "Task types: {types} · Questions: {questions}",
    BATCH_SEARCH: "Search by date or content",
    FILTER_ALL_POOLS: "All pools",
    BATCH_PROGRESS: "Progress",
    NO_BATCHES: "No batches in this range.",
    BATCH_LOAD_ERROR: "Could not load the batch history",
  },
  vi: {
    OVERVIEW_TITLE: "Tổng quan AI",
    OVERVIEW_DESCRIPTION: "Trạng thái kết nối dịch vụ AI, phiên bản prompt đang áp dụng và hạn mức vận hành.",
    TAB_OVERVIEW: "Tổng quan",
    TAB_GENERATION: "Sinh đề",
    TAB_CHAT: "Chatbot",
    TABS_ARIA_LABEL: "Các mục AI",
    STATUS_PANEL: "Sinh đề bằng AI",
    ENABLED: "Đang bật",
    DISABLED: "Đang tắt",
    PROMPT_VERSION: "Phiên bản prompt",
    TASK_TYPES: "Số dạng bài đang hỗ trợ",
    TASK_TYPES_VALUE: "{count} dạng bài",
    PROMPT_VERSION_VALUE: "Phiên bản {version}",
    UNLIMITED: "Không giới hạn",
    UNIT_QUESTIONS: "{count} câu",
    USED_TODAY: "Hôm nay đã dùng: {count}",
    USED_OF_LIMIT: "Số câu đã dùng hôm nay trên giới hạn ngày",
    UNIT_LANES: "{count} luồng",
    UNIT_CALLS: "{count} lượt",
    UNIT_HOURS: "{count} giờ",
    KEEP_PAUSED: "Không tự hủy",
    LIMITS_PANEL: "Giới hạn",
    MAX_PER_USER_DAY: "Mỗi QTV / ngày",
    MAX_PER_DAY: "Toàn hệ thống / ngày",
    MAX_JOBS: "Luồng song song toàn hệ thống",
    MAX_JOBS_PER_BATCH: "Luồng song song mỗi lô",
    MAX_CALLS: "Gọi AI / câu",
    PAUSED_EXPIRY: "Tự hủy lô tạm dừng sau",
    LIMIT_EDIT: "Chỉnh sửa",
    LIMIT_EXIT: "Thoát",
    LIMIT_SAVE: "Lưu",
    LIMIT_SAVED: "Đã lưu giới hạn. Áp dụng cho các lần sinh đề bắt đầu từ bây giờ.",
    LIMIT_INVALID: "Nhập số nguyên từ {min} đến {max}.",
    LIMIT_USER_ABOVE_GLOBAL: "Không được lớn hơn giới hạn toàn hệ thống ({ceiling}).",
    LIMIT_BATCH_ABOVE_PLATFORM: "Không được lớn hơn luồng song song toàn hệ thống ({ceiling}).",
    LIMIT_ERROR: "Không lưu được giới hạn. Vui lòng thử lại.",
    MAX_JOBS_HINT: "Tổng số tác vụ sinh đề chạy cùng lúc. Đặt theo giới hạn tốc độ của nhà cung cấp AI.",
    MAX_JOBS_PER_BATCH_HINT: "Số tác vụ của một lô chạy cùng lúc; mỗi dòng của lô được chia thành ngần ấy tác vụ. Khi nhiều lô cùng chạy, luồng trống được chia đều cho các lô.",
    MAX_CALLS_HINT: "Tính cả lần viết, duyệt và tạo media. Hết lượt thì câu đó dừng viết lại.",
    PAUSED_EXPIRY_HINT: "Lô tạm dừng quá số giờ này sẽ tự hủy (0 = không tự hủy); áp dụng cả cho lô đang dừng.",
    LOAD_ERROR_TITLE: "Không tải được cấu hình AI",
    LOAD_ERROR_RETRY: "Thử lại",
    LOADING: "Đang tải",
    GENERATION_TITLE: "Sinh đề bằng AI",
    DATE_RANGE: "Khoảng ngày",
    FILTER_DATE_RANGE: "Lọc theo ngày tạo",
    PRESET_TODAY: "Hôm nay",
    PRESET_LAST7: "7 ngày",
    PRESET_LAST30: "30 ngày",
    PRESET_THIS_MONTH: "Tháng này",
    SAVED: "Đã lưu thành bản nháp",
    FAILED: "Thất bại",
    ITEMS: "Số câu đã tạo",
    ITEMS_DETAIL: "{saved} đã lưu thành bản nháp",
    FAILED_RATE: "Lỗi",
    FAILED_DETAIL: "{count}/{total} câu",
    TOKENS: "Token (vào / ra)",
    TOKENS_DETAIL: "Tổng {total} token · {calls} lần gọi AI",
    BY_TASK_TYPE: "Theo dạng bài",
    TASK_TYPE: "Dạng bài",
    FAILURES_PANEL: "Vì sao câu hỏi thất bại",
    FAILURE: "Lý do",
    COUNT: "Số câu",
    NO_FAILURES: "Không có lỗi nào trong khoảng thời gian này.",
    NO_DATA_TITLE: "Chưa sinh câu nào trong khoảng này",
    NO_DATA_DESCRIPTION: "Hãy tạo câu hỏi bằng AI từ ngân hàng đề để xem kết quả ở đây.",
    RECENT_JOBS: "Các lần tạo gần đây",
    JOB_TYPE: "Dạng bài",
    JOB_LEVEL: "Cấp độ",
    JOB_RESULT: "Kết quả",
    JOB_STATUS: "Trạng thái",
    JOB_WHEN: "Tạo lúc",
    JOB_SEARCH: "Tìm theo dạng bài, cấp độ hoặc ngày tạo",
    FILTER_ALL_TYPES: "Tất cả dạng bài",
    FILTER_ALL_STATUSES: "Tất cả trạng thái",
    FILTER_ALL_REASONS: "Tất cả lý do thất bại",
    NO_JOBS: "Chưa có lần tạo nào.",
    JOB_BATCH: "Lô #{seq}",
    JOB_BATCH_TITLE: "Mở lô sinh đề chứa job này",
    BATCH_HISTORY: "Lịch sử lô sinh đề",
    BATCH_POOL: "Kho đề",
    BATCH_CONTENT: "Nội dung",
    BATCH_CONTENT_VALUE: "{types} dạng bài · {questions} câu",
    BATCH_SEARCH: "Tìm theo ngày hoặc nội dung",
    FILTER_ALL_POOLS: "Tất cả kho",
    BATCH_PROGRESS: "Tiến độ",
    NO_BATCHES: "Không có lô nào trong khoảng này.",
    BATCH_LOAD_ERROR: "Không tải được lịch sử lô sinh đề",
  },
} as const;

/** The same keys in every language; the values are plain strings, not the literal English text. */
/**
 * The generation limits edited on the overview page: the platform setting behind each and the range the server
 * accepts (an AI call allowance below 5 would allow no write-review round at all). A daily limit of 0 is unlimited.
 */
export const GENERATION_LIMITS = [
  { field: "maxItemsPerUserPerDay", settingKey: "question_generation_max_items_per_user_per_day", label: "MAX_PER_USER_DAY", unit: "UNIT_QUESTIONS", min: 0, max: 10_000 },
  { field: "maxItemsPerDayGlobal", settingKey: "question_generation_max_items_per_day", label: "MAX_PER_DAY", unit: "UNIT_QUESTIONS", min: 0, max: 100_000 },
  { field: "maxConcurrentJobs", settingKey: "question_generation_max_concurrent_jobs", label: "MAX_JOBS", unit: "UNIT_LANES", min: 1, max: 20 },
  { field: "maxConcurrentJobsPerBatch", settingKey: "question_generation_max_concurrent_jobs_per_batch", label: "MAX_JOBS_PER_BATCH", unit: "UNIT_LANES", min: 1, max: 20 },
  { field: "maxCallsPerItem", settingKey: "question_generation_max_calls_per_item", label: "MAX_CALLS", unit: "UNIT_CALLS", min: 5, max: 200 },
  { field: "pausedBatchExpiryHours", settingKey: "question_generation_paused_batch_expiry_hours", label: "PAUSED_EXPIRY", unit: "UNIT_HOURS", min: 0, max: 168 },
] as const;

/** Today's use shown against the daily limits: the admin's own for the per-admin limit, everyone's for the platform's. */
export interface DailyUsage {
  maxItemsPerUserPerDay: number;
  maxItemsPerDayGlobal: number;
}

/** A daily limit counts as nearly used up from this share on, and its bar turns to the warning colour. */
export const USAGE_WARNING_RATIO = 0.9;

/** What a value of 0 means, for the limits where 0 is not "unlimited". */
export const LIMIT_ZERO_LABEL: Partial<Record<GenerationLimit["field"], "KEEP_PAUSED">> = {
  pausedBatchExpiryHours: "KEEP_PAUSED",
};

export type GenerationLimit = (typeof GENERATION_LIMITS)[number];

/**
 * The server's pair rules: each of these limits may not exceed its ceiling (0 = no limit on either side), and the
 * field shows the message with the ceiling's value.
 */
export const LIMIT_CEILINGS = [
  { field: "maxItemsPerUserPerDay", ceiling: "maxItemsPerDayGlobal", message: "LIMIT_USER_ABOVE_GLOBAL" },
  { field: "maxConcurrentJobsPerBatch", ceiling: "maxConcurrentJobs", message: "LIMIT_BATCH_ABOVE_PLATFORM" },
] as const satisfies readonly { field: GenerationLimit["field"]; ceiling: GenerationLimit["field"]; message: string }[];

export type LimitCeiling = (typeof LIMIT_CEILINGS)[number];

/** The help lines under the limits while they are edited, in the order of the fields. */
/** Each explained limit with its explanation: the panel shows the limit's name in front of the sentence. */
export const LIMIT_HINTS = [
  { label: "MAX_JOBS", hint: "MAX_JOBS_HINT" },
  { label: "MAX_JOBS_PER_BATCH", hint: "MAX_JOBS_PER_BATCH_HINT" },
  { label: "MAX_CALLS", hint: "MAX_CALLS_HINT" },
  { label: "PAUSED_EXPIRY", hint: "PAUSED_EXPIRY_HINT" },
] as const;

export type AiAdminCopy = { readonly [K in keyof (typeof AI_ADMIN_COPY)["en"]]: string };
