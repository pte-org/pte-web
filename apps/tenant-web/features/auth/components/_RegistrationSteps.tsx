import type { ReactElement } from "react";
import { cn } from "@pte/ui";
import type { RegistrationText } from "../constants";
import type { RegistrationStep } from "../registrationForm";

interface RegistrationStepsProps {
  text: RegistrationText;
  current: RegistrationStep;
}

const fill = (template: string, values: Record<string, number>): string =>
  Object.entries(values).reduce(
    (out, [key, value]) => out.replace(`{${key}}`, String(value)),
    template,
  );

const TOTAL_STEPS = 2;

/** "Step 1 of 2" / "Bước 1/2", for the heading row beside the step list. */
export const stepProgressText = (text: RegistrationText, current: RegistrationStep): string =>
  fill(text.stepProgress, { current, total: TOTAL_STEPS });

/** Where the applicant is in the two-step form: a numbered marker per step, joined by a line. */
export const RegistrationSteps = ({ text, current }: RegistrationStepsProps): ReactElement => {
  const steps: { step: RegistrationStep; label: string }[] = [
    { step: 1, label: text.stepOrganization },
    { step: 2, label: text.stepVerification },
  ];
  return (
    <nav aria-label={text.stepsLabel}>
      <ol className="flex items-center gap-3">
        {steps.map(({ step, label }, index) => {
          const done = step < current;
          const active = step === current;
          return (
            <li
              key={step}
              // Only the step followed by the connector stretches, so the line runs all the way to the last step.
              className={cn(
                "flex min-w-0 items-center gap-3",
                index < steps.length - 1 ? "flex-1" : "shrink-0",
              )}
              aria-current={active ? "step" : undefined}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold",
                  active || done ? "bg-action text-white" : "bg-slate-100 text-slate-500",
                )}
              >
                {done ? "✓" : step}
              </span>
              <span
                className={cn(
                  "truncate text-sm",
                  active ? "font-semibold text-slate-950" : "text-slate-500",
                )}
              >
                {label}
              </span>
              {index < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={cn(
                    "hidden h-0.5 flex-1 rounded-full sm:block",
                    done ? "bg-action" : "bg-[var(--control-border)]",
                  )}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
