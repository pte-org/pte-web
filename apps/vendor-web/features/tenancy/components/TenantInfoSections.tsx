"use client";

import type { ReactElement, ReactNode } from "react";
import { OfficeBuildingIcon, ShieldIcon, UsersIcon } from "@pte/ui";
import { CopyButton } from "../../commercialization/components/CopyButton";
import type { ApplicationQuestionsText } from "../../commercialization/applicationQuestionsCopy";
import type { TenantApplicationRecord } from "../applicationRecord";
import type { TENANT_DETAIL_TEXT } from "../constants";
import { formatStudentCount } from "../tenantInfoCopy";
import type { Tenant } from "../types";

type DetailText = { readonly [K in keyof typeof TENANT_DETAIL_TEXT]: (typeof TENANT_DETAIL_TEXT)[K] extends string ? string : never };

/** Field label, in sentence case like the application screen, so the two read as one family. */
const LABEL = "text-xs font-medium text-slate-500";
const VALUE = "mt-1 text-sm font-medium text-slate-900";
const GRID = "grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2";

interface TenantInfoSectionsProps {
  tenant: Tenant;
  text: Pick<
    DetailText,
    | "GROUP_ORGANIZATION"
    | "GROUP_PLAN"
    | "GROUP_IDENTITY"
    | "ID_LABEL"
    | "CODE_LABEL"
    | "ORGANIZATION_TYPE_LABEL"
    | "TAX_CODE_LABEL"
    | "STUDENT_LIMIT_LABEL"
    | "EMPTY_VALUE"
  >;
  /** The kind of organization as a reader's label, not the stored value. */
  organizationType: string;
  studentsUnit: string;
  /** The application the organization began as; null when it has none to show. */
  record: TenantApplicationRecord | null;
  applicationText: Pick<ApplicationQuestionsText, "ADDRESS" | "NOT_PROVIDED">;
}

const Field = ({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }): ReactElement => (
  <div className={wide ? "sm:col-span-2" : undefined}>
    <p className={LABEL}>{label}</p>
    <div className={VALUE}>{children}</div>
  </div>
);

/** A value that is copied often: a technical id or code, in a monospace face with a copy button. */
const Copyable = ({ value, mono }: { value: string; mono?: boolean }): ReactElement => (
  <div className="flex items-center gap-1.5">
    <span className={mono ? "font-mono text-xs" : undefined}>{value}</span>
    <CopyButton value={value} />
  </div>
);

const SectionTitle = ({ icon, children }: { icon: ReactElement; children: ReactNode }): ReactElement => (
  <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-slate-900">
    {icon}
    <span>{children}</span>
  </h2>
);

const Divider = (): ReactElement => <div className="my-6 border-t border-slate-100" />;

/** The organization's details as one card of three sections, in the same style as the application screen. */
export const TenantInfoSections = ({
  tenant,
  text: T,
  organizationType,
  studentsUnit,
  record,
  applicationText,
}: TenantInfoSectionsProps): ReactElement => (
  <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
    <SectionTitle icon={<OfficeBuildingIcon className="h-5 w-5 text-slate-500" />}>{T.GROUP_ORGANIZATION}</SectionTitle>
    <div className={GRID}>
      <Field label={T.ORGANIZATION_TYPE_LABEL}>{organizationType}</Field>
      <Field label={T.TAX_CODE_LABEL}>
        {tenant.taxCode ? <Copyable value={tenant.taxCode} mono /> : <span className="text-slate-400">{T.EMPTY_VALUE}</span>}
      </Field>
      {record && (
        <Field label={applicationText.ADDRESS} wide>
          {record.address ?? <span className="text-slate-400">{applicationText.NOT_PROVIDED}</span>}
        </Field>
      )}
    </div>

    <Divider />
    <SectionTitle icon={<UsersIcon className="h-5 w-5 text-slate-500" />}>{T.GROUP_PLAN}</SectionTitle>
    <div className={GRID}>
      <Field label={T.STUDENT_LIMIT_LABEL}>{formatStudentCount(tenant.seatsTotal, studentsUnit)}</Field>
    </div>

    <Divider />
    <SectionTitle icon={<ShieldIcon className="h-5 w-5 text-slate-500" />}>{T.GROUP_IDENTITY}</SectionTitle>
    <div className={GRID}>
      <Field label={T.ID_LABEL}>
        <Copyable value={tenant.id} mono />
      </Field>
      <Field label={T.CODE_LABEL}>
        <Copyable value={tenant.code} mono />
      </Field>
    </div>
  </div>
);
