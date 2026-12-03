import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LoginAccountDetails } from "../../../../features/tenancy/components/_LoginAccountDetails";
import { LOGIN_ACCOUNT_STATUS_VARIANT, LOGIN_ACCOUNT_TEXT } from "../../../../features/tenancy/constants";
import type { LoginAccount } from "../../../../features/tenancy/types";

const account = {
  id: "9f1c0000-0000-4000-8000-000000000001",
  fullName: "",
  email: "host@example.com",
  username: "lolisuki182.host",
  roles: ["HOST_ADMIN"],
  status: "active",
  mustChangePassword: true,
} as LoginAccount;

const render = (overrides: Partial<LoginAccount> = {}): string =>
  renderToStaticMarkup(
    <LoginAccountDetails
      account={{ ...account, ...overrides }}
      text={LOGIN_ACCOUNT_TEXT}
      roleLabels={{ HOST_ADMIN: "Host admin" }}
      statusLabels={{ active: "Active", suspended: "Suspended" }}
      statusVariant={LOGIN_ACCOUNT_STATUS_VARIANT}
      resetAction={<button>reset</button>}
    />,
  );

describe("LoginAccountDetails", () => {
  it("says so when the full name is missing instead of leaving it blank", () => {
    expect(render()).toContain(LOGIN_ACCOUNT_TEXT.NOT_UPDATED);
    // The API can send null for a name that was never set.
    expect(render({ fullName: null as unknown as string })).toContain(LOGIN_ACCOUNT_TEXT.NOT_UPDATED);
    expect(render({ fullName: "Nguyễn Văn A" })).not.toContain(LOGIN_ACCOUNT_TEXT.NOT_UPDATED);
  });

  it("shows the password state as a status, and its opposite once done", () => {
    expect(render()).toContain(LOGIN_ACCOUNT_TEXT.PASSWORD_STATE_REQUIRED);
    const done = render({ mustChangePassword: false });
    expect(done).toContain(LOGIN_ACCOUNT_TEXT.PASSWORD_STATE_NOT_REQUIRED);
    expect(done).not.toContain(LOGIN_ACCOUNT_TEXT.PASSWORD_STATE_REQUIRED);
  });

  it("puts the reset action on the account heading's row and has no repeated section title", () => {
    const html = render();
    expect(html.indexOf("reset")).toBeLessThan(html.indexOf(LOGIN_ACCOUNT_TEXT.FULL_NAME_LABEL));
    expect(html).not.toContain(LOGIN_ACCOUNT_TEXT.TITLE);
  });
});
