export const LICENSES_QUERY_KEY = ["licenses"] as const;
export const QUOTA_HISTORY_QUERY_KEY = ["quotaHistory"] as const;








export const QUOTA_HISTORY_TEXT = {
  TITLE: "Quota History",
  EMPTY: "No quota transactions yet.",
  EMPTY_VALUE: "—",
  CLOSE: "Close",
} as const;

// No ACTOR column: `actorUserId` is a raw UUID (admin has no user-identity
// lookup — iam owns that), so showing it as-is would just be unreadable
// noise, not a real "granted by" name.
export const QUOTA_HISTORY_TABLE_HEADERS = {
  DATE: "Date",
  PACKAGE: "Package",
  AMOUNT: "Amount",
  NOTE: "Note",
} as const;
