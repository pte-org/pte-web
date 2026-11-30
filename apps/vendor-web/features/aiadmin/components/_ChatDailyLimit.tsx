"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Button, Input, PencilIcon, useToast } from "@pte/ui";
import { useSavePlatformSetting } from "../aiConfigApi";
import {
  CHAT_DAILY_LIMIT_KEY,
  CHAT_DAILY_LIMIT_MAX,
  CHAT_DAILY_LIMIT_MIN,
  fill,
  type AiConfigCopy,
} from "../aiConfigConstants";

interface ChatDailyLimitProps {
  value: number;
  copy: AiConfigCopy;
}

const isValid = (raw: string): boolean => {
  const value = Number(raw);
  return raw.trim() !== "" && Number.isInteger(value) && value >= CHAT_DAILY_LIMIT_MIN && value <= CHAT_DAILY_LIMIT_MAX;
};

/** How many chatbot messages one student may send a day; 0 means no limit. */
export const ChatDailyLimit = ({ value, copy }: ChatDailyLimitProps): ReactElement => {
  const [draft, setDraft] = useState<string | null>(null);
  const save = useSavePlatformSetting();
  const { showToast } = useToast();
  const submit = (): void => {
    if (draft === null) return;
    save.mutate({ key: CHAT_DAILY_LIMIT_KEY, value: Number(draft) }, {
      onSuccess: () => { setDraft(null); showToast(copy.SAVED, { tone: "success" }); },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
    });
  };
  const invalid = draft !== null && !isValid(draft);

  return (
    <div className="flex flex-col gap-3 border-t border-[var(--shell-border)] pt-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="space-y-1">
        <span className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">{copy.CHAT_DAILY_LIMIT}</span>
        {draft === null ? (
          <p className="text-sm font-medium text-[var(--ink-primary)]">{value === 0 ? copy.CHAT_DAILY_LIMIT_ZERO : value}</p>
        ) : (
          <Input aria-label={copy.CHAT_DAILY_LIMIT} type="number" className="w-28" value={draft}
            min={CHAT_DAILY_LIMIT_MIN} max={CHAT_DAILY_LIMIT_MAX} onChange={(event) => setDraft(event.target.value)}
            error={invalid ? fill(copy.LIMIT_INVALID, { min: CHAT_DAILY_LIMIT_MIN, max: CHAT_DAILY_LIMIT_MAX }) : undefined} />
        )}
      </div>
      {draft === null ? (
        <Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />}
          onClick={() => setDraft(String(value))}>{copy.EDIT}</Button>
      ) : (
        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" variant="secondary" onClick={() => setDraft(null)} disabled={save.isPending}>{copy.CANCEL}</Button>
          <Button size="sm" onClick={submit} isLoading={save.isPending} disabled={invalid}>{copy.SAVE}</Button>
        </div>
      )}
    </div>
  );
};
