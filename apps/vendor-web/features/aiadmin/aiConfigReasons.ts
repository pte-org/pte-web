type Locale = "en" | "vi";

/** Why a connection test failed, in words an admin without a technical background can act on. */
const PROBE_REASONS: Record<Locale, Record<string, string>> = {
  en: {
    UNAUTHORIZED: "the key is wrong or was revoked",
    MODEL_NOT_FOUND: "this account cannot use that model",
    UNREACHABLE: "the service could not be reached",
    ADDRESS_REFUSED: "this address is not allowed (use an https address on the internet)",
    UNAVAILABLE: "the service is busy or out of credit, try again later",
    EMPTY_RESPONSE: "the service answered nothing",
    REJECTED: "the service refused the request",
    NO_PICTURE: "this model cannot draw pictures",
    NO_AUDIO_SUPPORT: "this model cannot hear audio",
  },
  vi: {
    UNAUTHORIZED: "key sai hoặc đã bị thu hồi",
    MODEL_NOT_FOUND: "tài khoản này không dùng được model đó",
    UNREACHABLE: "không kết nối được tới dịch vụ",
    ADDRESS_REFUSED: "địa chỉ không được phép (dùng địa chỉ https trên internet)",
    UNAVAILABLE: "dịch vụ đang bận hoặc hết tiền, thử lại sau",
    EMPTY_RESPONSE: "dịch vụ không trả lời gì",
    REJECTED: "dịch vụ từ chối yêu cầu",
    NO_PICTURE: "model này không vẽ được ảnh",
    NO_AUDIO_SUPPORT: "model này không nghe được audio",
  },
};

const UNKNOWN: Record<Locale, string> = { en: "an unexpected error", vi: "lỗi không xác định" };

export const probeReason = (locale: Locale, code: string | null): string =>
  (code && PROBE_REASONS[locale][code]) || UNKNOWN[locale];

/**
 * The features report failures with their own code families (scoring PROVIDER_AUTH_FAILED, chat AUTH_FAILED,
 * generation ..._AUTH), so a code is matched by the word it contains rather than listed one by one.
 */
const CALL_REASON_PATTERNS: readonly (readonly [RegExp, string])[] = [
  [/AUTH/, "UNAUTHORIZED"],
  [/RATE_LIMIT|QUOTA/, "RATE_LIMITED"],
  [/TIMEOUT/, "TIMEOUT"],
  [/UNAVAILABLE|NETWORK/, "UNAVAILABLE"],
  [/DISABLED/, "DISABLED"],
];

const CALL_REASONS: Record<Locale, Record<string, string>> = {
  en: {
    UNAUTHORIZED: "the key is wrong, revoked or out of credit",
    RATE_LIMITED: "too many requests or the quota ran out",
    TIMEOUT: "the service took too long to answer",
    UNAVAILABLE: "the service could not be reached",
    DISABLED: "turned off on the Settings page",
  },
  vi: {
    UNAUTHORIZED: "key sai, bị thu hồi hoặc hết tiền",
    RATE_LIMITED: "gọi quá nhiều hoặc đã hết hạn mức",
    TIMEOUT: "dịch vụ phản hồi quá lâu",
    UNAVAILABLE: "không kết nối được tới dịch vụ",
    DISABLED: "đang tắt ở trang Cài đặt",
  },
};

export const callReason = (locale: Locale, code: string | null): string => {
  const match = code ? CALL_REASON_PATTERNS.find(([pattern]) => pattern.test(code)) : undefined;
  return match ? CALL_REASONS[locale][match[1]] : UNKNOWN[locale];
};
