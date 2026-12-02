"use client";

import type { ReactElement, ReactNode } from "react";
import { Badge, LockIcon, ShieldIcon, UserCircleIcon, type BadgeVariant } from "@pte/ui";
import { CopyButton } from "../../commercialization/components/CopyButton";
import type { LOGIN_ACCOUNT_TEXT } from "../constants";
import type { LoginAccount, LoginAccountStatus } from "../types";

type AccountText = Record<keyof typeof LOGIN_ACCOUNT_TEXT, string>;

interface LoginAccountDetailsProps {
  account: LoginAccount;
  text: AccountText;
  roleLabels: Readonly<Record<string, string>>;
  statusLabels: Readonly<Record<LoginAccountStatus, string>>;
  statusVariant: Readonly<Record<LoginAccountStatus, BadgeVariant>>;
  /** The reset-password button, shown on the same row as the account heading. */
  resetAction: ReactNode;
}

// Same label and value styles as the organization tab, so the two tabs read as one family.
const LABEL = "text-xs font-medium text-slate-500";
const VALUE = "mt-1 text-sm font-medium text-slate-900";
const GRID = "grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2";

const Field = ({ label, children }: { label: string; children: ReactNode }): ReactElement => (
  <div>
    <p className={LABEL}>{label}</p>
    <div className={VALUE}>{children}</div>
  </div>
);

/** A value an admin copies while supporting the organization: the value, then a copy button. */
const Copyable = ({ value, mono }: { value: string; mono?: boolean }): ReactElement => (
  <div className="flex items-center gap-1.5">
    <span className={mono ? "font-mono text-xs" : undefined}>{value}</span>
    <CopyButton value={value} />
  </div>
);

/** A missing value is grey text, so an empty field is not mistaken for data that failed to load. */
const Empty = ({ children }: { children: ReactNode }): ReactElement => <span className="text-slate-400">{children}</span>;

const SectionTitle = ({ icon, children }: { icon: ReactElement; children: ReactNode }): ReactElement => (
  <h2 className="flex items-center gap-2 text-base font-semibold text-slate-900">
    {icon}
    <span>{children}</span>
  </h2>
);

export const LoginAccountDetails = ({
  account,
  text: T,
  roleLabels,
  statusLabels,
  statusVariant,
  resetAction,
}: LoginAccountDetailsProps): ReactElement => {
  const roles = account.roles.map((role) => roleLabels[role] ?? role).join(", ");
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <SectionTitle icon={<UserCircleIcon className="h-5 w-5 text-slate-500" />}>{T.GROUP_ACCOUNT}</SectionTitle>
        {resetAction}
      </div>
      <div className={GRID}>
        <Field label={T.FULL_NAME_LABEL}>{account.fullName?.trim() || <Empty>{T.NOT_UPDATED}</Empty>}</Field>
        <Field label={T.ROLES_LABEL}>{roles || <Empty>{T.EMPTY_VALUE}</Empty>}</Field>
        <Field label={T.EMAIL_LABEL}>
          <Copyable value={account.email} />
        </Field>
        <Field label={T.USERNAME_LABEL}>
          <Copyable value={account.username} mono />
        </Field>
        <Field label={T.STATUS_LABEL}>
          <Badge variant={statusVariant[account.status]}>{statusLabels[account.status]}</Badge>
        </Field>
      </div>

      <div className="my-6 border-t border-slate-100" />
      <div className="mb-4">
        <SectionTitle icon={<LockIcon className="h-5 w-5 text-slate-500" />}>{T.GROUP_SECURITY}</SectionTitle>
      </div>
      <div className={GRID}>
        <Field label={T.PASSWORD_STATE_LABEL}>
          <Badge variant={account.mustChangePassword ? "warning" : "success"}>
            {account.mustChangePassword ? T.PASSWORD_STATE_REQUIRED : T.PASSWORD_STATE_NOT_REQUIRED}
          </Badge>
        </Field>
      </div>

      <div className="my-6 border-t border-slate-100" />
      <div className="mb-4">
        <SectionTitle icon={<ShieldIcon className="h-5 w-5 text-slate-500" />}>{T.GROUP_TECHNICAL}</SectionTitle>
      </div>
      <div className={GRID}>
        <Field label={T.USER_ID_LABEL}>
          <Copyable value={account.id} mono />
        </Field>
      </div>
    </div>
  );
};
