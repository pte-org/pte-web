"use client";

import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import { Button, Input, MailIcon, Select } from "@pte/ui";
import { AUTH_ROUTES } from "../constants";
import { useRegistrationCopy } from "../hooks/useRegistrationCopy";
import { useRegistrationForm } from "../hooks/useRegistrationForm";
import { usePublicApplicationQuestions } from "../registrationApi";
import { PublicShell } from "@/features/public/components";
import { RegistrationAddressFields } from "./_RegistrationAddressFields";
import { RegistrationQuestions } from "./_RegistrationQuestions";
import { RegistrationSubmitted } from "./_RegistrationSubmitted";

const FormSection = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }): ReactElement => (
  <section className="space-y-4">
    <div>
      <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
    </div>
    {children}
  </section>
);

export const RegisterOrganizationView = (): ReactElement => {
  const { text: T, organizationTypes } = useRegistrationCopy();
  const questionsQuery = usePublicApplicationQuestions();
  const questions = questionsQuery.data ?? [];
  const form = useRegistrationForm(questions, () => void questionsQuery.refetch());
  const { values, errors, updateField } = form;

  if (form.submitted) {
    return (
      <PublicShell home>
        <RegistrationSubmitted text={T} />
      </PublicShell>
    );
  }

  const submitError = form.banner ? T[form.banner] : undefined;
  // A failed question list does not block the form: the server refuses an unanswered required question and the
  // form then reloads the list (see useRegistrationForm), so a flaky questions request never stops anyone applying.
  const questionsReady = !questionsQuery.isLoading;
  return (
    <PublicShell home>
      <section className="mx-auto max-w-4xl px-5 py-10 sm:py-14 lg:px-8 lg:py-18">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-xl font-bold text-slate-950">{T.detailsTitle}</h2>
            <p className="mt-1 text-sm text-slate-500">{T.detailsSubtitle}</p>
          </div>
          {submitError && (
            <div className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</div>
          )}
          <form className="mt-6 space-y-8" onSubmit={(event) => void form.handleSubmit(event)} noValidate>
            <FormSection title={T.sectionOrganization}>
              <div className="grid gap-5 sm:grid-cols-2">
                <Input
                  id="orgName"
                  label={T.organizationNameLabel}
                  placeholder={T.organizationNamePlaceholder}
                  value={values.orgName}
                  onChange={(event) => updateField("orgName", event.target.value)}
                  error={errors.fields.orgName ? T[errors.fields.orgName] : undefined}
                  required
                />
                <Select
                  id="orgType"
                  label={T.organizationTypeLabel}
                  placeholder={T.organizationTypePlaceholder}
                  options={organizationTypes}
                  value={values.orgType}
                  onChange={(event) => updateField("orgType", event.target.value)}
                  error={errors.fields.orgType ? T[errors.fields.orgType] : undefined}
                  required
                />
                <Input
                  id="requestedCode"
                  label={T.requestedCodeLabel}
                  helperText={T.requestedCodeHint}
                  placeholder={T.requestedCodePlaceholder}
                  value={values.requestedCode}
                  onChange={(event) => updateField("requestedCode", event.target.value.toLowerCase())}
                  error={errors.fields.requestedCode ? T[errors.fields.requestedCode] : undefined}
                  required
                />
                <Input
                  id="contactPhone"
                  label={T.phoneLabel}
                  type="tel"
                  placeholder={T.phonePlaceholder}
                  value={values.contactPhone}
                  onChange={(event) => updateField("contactPhone", event.target.value)}
                />
                <Input
                  id="contactEmail"
                  label={T.workEmailLabel}
                  type="email"
                  autoComplete="email"
                  placeholder={T.workEmailPlaceholder}
                  value={values.contactEmail}
                  onChange={(event) => updateField("contactEmail", event.target.value)}
                  error={errors.fields.contactEmail ? T[errors.fields.contactEmail] : undefined}
                  leftIcon={<MailIcon className="h-4 w-4" />}
                  required
                />
                <Input
                  id="taxCode"
                  label={T.taxCodeLabel}
                  helperText={T.taxCodeHelper}
                  placeholder={T.taxCodePlaceholder}
                  value={values.taxCode}
                  onChange={(event) => updateField("taxCode", event.target.value)}
                  error={errors.fields.taxCode ? T[errors.fields.taxCode] : undefined}
                  required
                />
              </div>
            </FormSection>
            <FormSection title={T.sectionAddress}>
              <RegistrationAddressFields
                text={T}
                values={values}
                errors={errors.fields}
                onChange={(field, value) => updateField(field, value)}
              />
            </FormSection>
            {(questionsQuery.isLoading || questionsQuery.isError || questions.length > 0) && (
              <FormSection title={T.sectionAbout} hint={T.sectionAboutHint}>
                <RegistrationQuestions
                  text={T}
                  questions={questions}
                  answers={values.answers}
                  errors={errors.answers}
                  isLoading={questionsQuery.isLoading}
                  isError={questionsQuery.isError}
                  onRetry={() => void questionsQuery.refetch()}
                  onChange={form.updateAnswer}
                  onBlur={form.checkAnswer}
                />
              </FormSection>
            )}
            <div className="flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1.5 text-xs text-slate-500">
                <p>{T.submitNote}</p>
                <p>
                  {T.alreadyHaveAccount}{" "}
                  <Link href={AUTH_ROUTES.login} className="font-semibold text-action hover:underline">
                    {T.signIn}
                  </Link>
                </p>
              </div>
              <Button
                type="submit"
                size="lg"
                disabled={!questionsReady}
                isLoading={form.isSubmitting}
                loadingText={T.submitting}
                rightIcon={<span aria-hidden="true">{T.submitIcon}</span>}
              >
                {T.submitApplication}
              </Button>
            </div>
          </form>
        </div>
      </section>
    </PublicShell>
  );
};
