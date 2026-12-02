"use client";

import type { ReactElement, ReactNode } from "react";
import { Input, Select, type SelectOption } from "@pte/ui";
import type { RegistrationText } from "../constants";
import type { RegistrationErrors, RegistrationField, RegistrationValues } from "../registrationForm";
import { RegistrationAddressFields } from "./_RegistrationAddressFields";

export const FormSection = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}): ReactElement => (
  <section className="space-y-4">
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
    </div>
    {children}
  </section>
);

interface RegistrationOrganizationStepProps {
  text: RegistrationText;
  organizationTypes: readonly SelectOption[];
  values: RegistrationValues;
  errors: RegistrationErrors["fields"];
  onChange: <K extends RegistrationField>(field: K, value: RegistrationValues[K]) => void;
}

/** First step: who the organization is, how to reach it, and where it is. */
export const RegistrationOrganizationStep = ({
  text: T,
  organizationTypes,
  values,
  errors,
  onChange,
}: RegistrationOrganizationStepProps): ReactElement => (
  <div className="space-y-8">
    <FormSection title={T.sectionOrganization}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Input
          id="orgName"
          plainLabel
          label={T.organizationNameLabel}
          placeholder={T.organizationNamePlaceholder}
          value={values.orgName}
          onChange={(event) => onChange("orgName", event.target.value)}
          error={errors.orgName ? T[errors.orgName] : undefined}
          required
        />
        <Select
          id="orgType"
          plainLabel
          label={T.organizationTypeLabel}
          placeholder={T.organizationTypePlaceholder}
          options={organizationTypes}
          value={values.orgType}
          onChange={(event) => onChange("orgType", event.target.value)}
          error={errors.orgType ? T[errors.orgType] : undefined}
          required
        />
        <Input
          id="requestedCode"
          plainLabel
          label={T.requestedCodeLabel}
          helperText={T.requestedCodeHint}
          placeholder={T.requestedCodePlaceholder}
          value={values.requestedCode}
          onChange={(event) => onChange("requestedCode", event.target.value.toLowerCase())}
          error={errors.requestedCode ? T[errors.requestedCode] : undefined}
          required
        />
        <Input
          id="contactPhone"
          plainLabel
          label={T.phoneLabel}
          labelHint={T.optionalSuffix}
          type="tel"
          placeholder={T.phonePlaceholder}
          value={values.contactPhone}
          onChange={(event) => onChange("contactPhone", event.target.value)}
        />
        <Input
          id="contactEmail"
          plainLabel
          label={T.workEmailLabel}
          type="email"
          autoComplete="email"
          placeholder={T.workEmailPlaceholder}
          value={values.contactEmail}
          onChange={(event) => onChange("contactEmail", event.target.value)}
          error={errors.contactEmail ? T[errors.contactEmail] : undefined}
          required
        />
        <Input
          id="taxCode"
          plainLabel
          label={T.taxCodeLabel}
          helperText={T.taxCodeHelper}
          placeholder={T.taxCodePlaceholder}
          value={values.taxCode}
          onChange={(event) => onChange("taxCode", event.target.value)}
          error={errors.taxCode ? T[errors.taxCode] : undefined}
          required
        />
      </div>
    </FormSection>
    <FormSection title={T.sectionAddress}>
      <RegistrationAddressFields
        text={T}
        values={values}
        errors={errors}
        onChange={(field, value) => onChange(field, value)}
      />
    </FormSection>
  </div>
);
