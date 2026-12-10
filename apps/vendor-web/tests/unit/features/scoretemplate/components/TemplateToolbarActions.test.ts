import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider, type ActionMenuProps } from "@pte/ui";

vi.mock("@/features/i18n/adminCopy", () => ({ useAdminCopy: (copy: unknown) => copy }));
// The real menu only renders its entries after a click; expose them so the test can read them.
vi.mock("@pte/ui", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@pte/ui")>()),
  ActionMenu: ({ items, label }: ActionMenuProps) =>
    createElement(
      "ul",
      { "aria-label": label },
      items.map((item) =>
        "label" in item
          ? createElement(
              "li",
              { key: item.label, "data-disabled": String(item.disabled === true) },
              item.label,
            )
          : null,
      ),
    ),
}));

import { TemplateToolbarActions } from "../../../../../features/scoretemplate/components/TemplateToolbarActions";

const noop = (): void => undefined;

const render = (props: {
  canActivate: boolean;
  isActivatable?: boolean;
  isSaving?: boolean;
  hasChanges?: boolean;
  isApproved?: boolean;
}): string =>
  renderToStaticMarkup(
    createElement(
      LocaleProvider,
      null,
      createElement(TemplateToolbarActions, {
        onSave: noop,
        hasChanges: props.hasChanges ?? true,
        onOpenTimeFrame: noop,
        onOpenCefrMix: noop,
        isSaving: props.isSaving ?? false,
        canActivate: props.canActivate,
        isActivatable: props.isActivatable ?? true,
        isApproved: props.isApproved ?? true,
        onActivate: noop,
        onSubmitApproval: noop,
      }),
    ),
  );

describe("TemplateToolbarActions", () => {
  it("keeps Save as a visible button", () => {
    expect(render({ canActivate: true })).toContain(">Save<");
  });

  it("disables Save until something changed", () => {
    const saveButton = (html: string): string => html.match(/<button[^>]*>/)?.[0] ?? "";
    expect(saveButton(render({ canActivate: false, hasChanges: false }))).toContain("disabled=\"\"");
    expect(saveButton(render({ canActivate: false, hasChanges: true }))).not.toContain("disabled=\"\"");
  });

  it("puts Activate in the actions menu, not in a visible button", () => {
    const html = render({ canActivate: true });
    expect(html).toContain('aria-label="Template actions"');
    expect(html).toContain(">Activate</li>");
    expect(html).not.toContain(">Activate</button>");
    expect(html.match(/<button/g)).toHaveLength(1);
  });

  it("offers the time frame and the CEFR mix to everyone, and Activate only to reviewers", () => {
    const html = render({ canActivate: false });
    // The template's details sit under the skill rail now, not in this menu.
    expect(html).not.toContain("Template information");
    expect(html).toContain(">Time frame</li>");
    expect(html).toContain(">CEFR mix</li>");
    expect(html).not.toContain("Activate");
    expect(html).not.toContain("Add task type");
    expect(render({ canActivate: true })).toContain(">Time frame</li>");
  });

  it("offers Submit for review until approved, and Activate instead once approved", () => {
    const unapproved = render({ canActivate: true, isApproved: false });
    expect(unapproved).toContain("Submit for review");
    expect(unapproved).not.toContain("Activate");
    const approved = render({ canActivate: true, isApproved: true });
    expect(approved).toContain(">Activate</li>");
    expect(approved).not.toContain("Submit for review");
  });

  it("disables the Activate entry until the template is ready", () => {
    expect(render({ canActivate: true, isActivatable: false })).toContain(
      'data-disabled="true">Activate',
    );
    expect(render({ canActivate: true, isActivatable: true })).toContain(
      'data-disabled="false">Activate',
    );
  });
});
