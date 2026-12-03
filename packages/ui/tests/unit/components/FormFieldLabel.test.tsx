import { describe, expect, it } from "vitest";
import { renderHtml } from "../testing/renderHtml";
import { FormField } from "../../../src/components/FormField";
import { Input } from "../../../src/components/Input";
import { Select } from "../../../src/components/Select";
import { Textarea } from "../../../src/components/Textarea";

const CAPS = "uppercase";
const PLAIN = "text-sm font-medium";

describe("field labels", () => {
  it("stay in small capitals by default, on every field", () => {
    expect(renderHtml(<FormField id="a" label="Name"><input id="a" /></FormField>)).toContain(CAPS);
    expect(renderHtml(<Input id="b" label="Name" />)).toContain(CAPS);
    expect(renderHtml(<Textarea id="c" label="Name" />)).toContain(CAPS);
    expect(renderHtml(<Select id="d" label="Name" options={[]} />)).toContain(CAPS);
  });

  it("can be plain sentence case where a form asks for it, on every field", () => {
    const fields = [
      renderHtml(<FormField id="a" label="Name" plainLabel><input id="a" /></FormField>),
      renderHtml(<Input id="b" label="Name" plainLabel />),
      renderHtml(<Textarea id="c" label="Name" plainLabel />),
      renderHtml(<Select id="d" label="Name" options={[]} plainLabel />),
    ];

    for (const html of fields) {
      expect(html).toContain(PLAIN);
      expect(html).not.toMatch(/<label[^>]*uppercase/);
    }
  });

  it("can carry a quiet note after the label, and shows none unless one is given", () => {
    const withHint = renderHtml(<Input id="a" label="Website" labelHint="(optional)" />);
    expect(withHint).toContain("(optional)");
    expect(withHint).toContain("text-[var(--ink-muted)]");
    expect(renderHtml(<Input id="b" label="Website" />)).not.toContain("(optional)");
  });

  it("keeps the required marker next to a plain label", () => {
    const html = renderHtml(<Input id="a" label="Name" plainLabel required labelHint="(hint)" />);
    expect(html).toContain("*");
    expect(html.indexOf("*")).toBeLessThan(html.indexOf("(hint)"));
  });
});
