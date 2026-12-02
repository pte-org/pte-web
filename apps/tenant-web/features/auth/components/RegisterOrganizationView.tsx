"use client";

import { useEffect, useRef, type ReactElement } from "react";
import Link from "next/link";
import { Button } from "@pte/ui";
import { AUTH_ROUTES } from "../constants";
import { useRegistrationCopy } from "../hooks/useRegistrationCopy";
import { useRegistrationForm } from "../hooks/useRegistrationForm";
import { usePublicApplicationQuestions } from "../registrationApi";
import { PublicShell } from "@/features/public/components";
import { FormSection, RegistrationOrganizationStep } from "./_RegistrationOrganizationStep";
import { RegistrationQuestions } from "./_RegistrationQuestions";
import { RegistrationSteps, stepProgressText } from "./_RegistrationSteps";
import { RegistrationSubmitted } from "./_RegistrationSubmitted";

const FOCUSABLE_FIRST = "input:not([type=hidden]), textarea, button[aria-haspopup]";

export const RegisterOrganizationView = (): ReactElement => {
  const { text: T, organizationTypes } = useRegistrationCopy();
  const questionsQuery = usePublicApplicationQuestions();
  const questions = questionsQuery.data ?? [];
  // While the questions load the second step is assumed; once they arrive an empty list makes it one step.
  const hasQuestionStep = questionsQuery.isLoading || questionsQuery.isError || questions.length > 0;
  const form = useRegistrationForm(questions, () => void questionsQuery.refetch(), hasQuestionStep);
  const { values, errors, step } = form;
  const cardRef = useRef<HTMLDivElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const previousStep = useRef(step);

  // A new step starts at its first field, with the step indicator in view, instead of leaving focus on a button
  // that has just disappeared.
  useEffect(() => {
    if (previousStep.current === step) return;
    previousStep.current = step;
    cardRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
    formRef.current?.querySelector<HTMLElement>(FOCUSABLE_FIRST)?.focus({ preventScroll: true });
  }, [step]);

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
        <div ref={cardRef} className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div className="space-y-5 border-b border-slate-100 pb-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-slate-950">{T.detailsTitle}</h2>
                <p className="mt-1 text-sm text-slate-500">{T.detailsSubtitle}</p>
              </div>
              {hasQuestionStep && (
                <p className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {stepProgressText(T, step)}
                </p>
              )}
            </div>
            {hasQuestionStep && <RegistrationSteps text={T} current={step} />}
          </div>
          {submitError && (
            <div className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{submitError}</div>
          )}
          <form
            ref={formRef}
            className="mt-6 space-y-8"
            onSubmit={(event) => void form.handleSubmit(event)}
            noValidate
          >
            {step === 1 ? (
              <RegistrationOrganizationStep
                text={T}
                organizationTypes={organizationTypes}
                values={values}
                errors={errors.fields}
                onChange={form.updateField}
              />
            ) : (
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
            <div className="flex flex-col gap-4 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-slate-500">{form.isLastStep ? T.submitNote : ""}</p>
              <div className="flex flex-col-reverse gap-3 sm:flex-row">
                {step === 2 && (
                  <Button type="button" size="lg" variant="secondary" onClick={form.goBack} disabled={form.isSubmitting}>
                    <span aria-hidden="true">←</span> {T.previousStep}
                  </Button>
                )}
                <Button
                  type="submit"
                  size="lg"
                  disabled={!questionsReady}
                  isLoading={form.isSubmitting}
                  loadingText={T.submitting}
                  rightIcon={<span aria-hidden="true">{T.submitIcon}</span>}
                >
                  {form.isLastStep ? T.submitApplication : T.nextStep}
                </Button>
              </div>
            </div>
          </form>
          <p className="mt-6 border-t border-slate-100 pt-5 text-center text-sm text-slate-500">
            {T.alreadyHaveAccount}{" "}
            <Link href={AUTH_ROUTES.login} className="font-semibold text-action hover:underline">
              {T.signIn}
            </Link>
          </p>
        </div>
      </section>
    </PublicShell>
  );
};
