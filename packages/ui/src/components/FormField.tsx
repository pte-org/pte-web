import type { ReactElement, ReactNode } from "react";
import { cn } from "../utils/cn";

interface FormFieldProps {
  id?: string;
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  /** Label in ordinary sentence case instead of small capitals; for forms whose labels are whole phrases. */
  plainLabel?: boolean;
  /** A quieter note after the label, such as "(optional)". */
  labelHint?: string;
  children: ReactNode;
  className?: string;
}

export const FormField = ({
  id,
  label,
  error,
  helperText,
  required = false,
  plainLabel = false,
  labelHint,
  children,
  className,
}: FormFieldProps): ReactElement => (
  <div className={cn("flex flex-col gap-1", className)}>
    {label && (
      <label
        htmlFor={id}
        className={
          plainLabel
            ? "text-sm font-medium text-[var(--ink-primary)]"
            : "text-xs font-medium uppercase tracking-wide text-[var(--ink-secondary)]"
        }
      >
        {label}
        {required && (
          <span aria-hidden="true" className="ml-1 text-[var(--blush-action)]">
            *
          </span>
        )}
        {labelHint && (
          <span className="ml-1.5 text-xs font-normal normal-case tracking-normal text-[var(--ink-muted)]">
            {labelHint}
          </span>
        )}
      </label>
    )}
    {children}
    {helperText && !error && <span className="text-xs text-[var(--ink-muted)]">{helperText}</span>}
    {error && <span className="text-xs text-[var(--blush-action)]">{error}</span>}
  </div>
);
