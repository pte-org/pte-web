import type { ReactElement } from "react";
import { Input } from "@pte/ui";
import type { AiAdminCopy, GenerationLimit } from "../constants";

interface LimitEditorProps {
  limit: GenerationLimit;
  value: string;
  invalid: boolean;
  copy: AiAdminCopy;
  /** Shown under the field while the value is valid. */
  hint?: string;
  /** Why a value within range still cannot be saved (it conflicts with another limit). */
  conflict?: string;
  onChange: (value: string) => void;
}

/** The field of one generation limit while the panel is being edited. */
export const LimitEditor = ({ limit, value, invalid, copy, hint, conflict, onChange }: LimitEditorProps): ReactElement => {
  const message = invalid
    ? copy.LIMIT_INVALID.replace("{min}", String(limit.min)).replace("{max}", String(limit.max))
    : conflict ?? hint;
  return (
    <div className="flex flex-col gap-1">
      <Input aria-label={copy[limit.label]} type="number" min={limit.min} max={limit.max} className="w-full"
        value={value} onChange={(event) => onChange(event.target.value)} />
      {message ? (
        <p className={conflict && !invalid ? "text-xs text-[var(--blush-action)]" : "text-xs text-[var(--ink-muted)]"}>
          {message}
        </p>
      ) : null}
    </div>
  );
};
