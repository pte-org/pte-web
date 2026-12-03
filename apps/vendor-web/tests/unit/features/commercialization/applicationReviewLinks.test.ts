import { describe, expect, it } from "vitest";
import {
  DEFAULT_TAX_LOOKUP_URL,
  TAX_LOOKUP_URL,
  resolveExternalUrl,
} from "../../../../features/commercialization/applicationReviewLinks";

describe("resolveExternalUrl", () => {
  it("uses the configured address when it is an http or https URL", () => {
    expect(resolveExternalUrl("https://example.vn/tra-cuu", DEFAULT_TAX_LOOKUP_URL)).toBe("https://example.vn/tra-cuu");
    expect(resolveExternalUrl("  http://intranet.local/mst  ", DEFAULT_TAX_LOOKUP_URL)).toBe("http://intranet.local/mst");
  });

  it("falls back when nothing is configured", () => {
    expect(resolveExternalUrl(undefined, DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
    expect(resolveExternalUrl("", DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
    expect(resolveExternalUrl("   ", DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
  });

  it("never turns a value that is not a web address into a link", () => {
    expect(resolveExternalUrl("javascript:alert(1)", DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
    expect(resolveExternalUrl("data:text/html,<script>1</script>", DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
    expect(resolveExternalUrl("ftp://example.vn", DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
    expect(resolveExternalUrl("thuvienphapluat.vn/ma-so-thue", DEFAULT_TAX_LOOKUP_URL)).toBe(DEFAULT_TAX_LOOKUP_URL);
  });
});

describe("the lookup address", () => {
  it("defaults to the Thư Viện Pháp Luật tax code page", () => {
    expect(DEFAULT_TAX_LOOKUP_URL).toBe("https://thuvienphapluat.vn/ma-so-thue");
  });

  it("is the default unless the environment sets another web address", () => {
    expect(TAX_LOOKUP_URL).toMatch(/^https?:\/\//);
  });
});
