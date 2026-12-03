import type { ReactElement, TextareaHTMLAttributes } from "react";
import { cn } from "../utils/cn";
import { FormField } from "./FormField";

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
  /** See FormField: sentence-case label and a quiet note after it. Off unless set. */
  plainLabel?: boolean;
  labelHint?: string;
}

export const Textarea = ({
  id,
  label,
  error,
  helperText,
  plainLabel,
  labelHint,
  className,
  required,
  ...props
}: TextareaProps): ReactElement => (
  <FormField
    id={id}
    label={label}
    error={error}
    helperText={helperText}
    required={required}
    plainLabel={plainLabel}
    labelHint={labelHint}
  >
    <textarea
      id={id}
      required={required}
      className={cn(
        "min-h-24 rounded-md border bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition-colors placeholder:text-gray-400 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/20",
        error ? "border-red-500" : "border-gray-300",
        className,
      )}
      aria-invalid={error ? true : undefined}
      {...props}
    />
  </FormField>
);
