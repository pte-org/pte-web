/** Used when no lookup address is configured. */
export const DEFAULT_TAX_LOOKUP_URL = "https://thuvienphapluat.vn/ma-so-thue";

/**
 * An address from configuration, accepted only if it is an http or https URL, else the fallback. The link opens in the
 * reviewer's browser, so a mistyped or hostile value (for example a javascript: address) must never become a link.
 */
export const resolveExternalUrl = (value: string | undefined, fallback: string): string => {
  const candidate = value?.trim();
  if (!candidate) return fallback;
  try {
    const url = new URL(candidate);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : fallback;
  } catch {
    return fallback;
  }
};

/**
 * Where a reviewer looks up an applicant's tax code. Set NEXT_PUBLIC_TAX_LOOKUP_URL to point it somewhere else; it is
 * read at build time, so rebuild after changing it.
 */
export const TAX_LOOKUP_URL = resolveExternalUrl(process.env.NEXT_PUBLIC_TAX_LOOKUP_URL, DEFAULT_TAX_LOOKUP_URL);
