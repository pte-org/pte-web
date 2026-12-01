"use client";

import { useEffect, useState, type ReactElement } from "react";
import { ApiError, getUserFacingApiErrorMessage, type AiProviderResponse } from "@pte/api-client";
import { Button, Modal, PasswordInput, useToast } from "@pte/ui";
import { useRevealAiKey } from "../aiConfigApi";
import { KEY_REVEAL_SECONDS, fill, type AiConfigCopy } from "../aiConfigConstants";

interface AiKeyRevealDialogProps {
  provider: AiProviderResponse;
  copy: AiConfigCopy;
  onClose: () => void;
}

const SECOND_MS = 1000;

/** Shows a stored key after the admin's password, then forgets it after a short countdown or on close. */
export const AiKeyRevealDialog = ({ provider, copy, onClose }: AiKeyRevealDialogProps): ReactElement => {
  const [password, setPassword] = useState("");
  const [key, setKey] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(KEY_REVEAL_SECONDS);
  const reveal = useRevealAiKey();
  const { showToast } = useToast();

  useEffect(() => {
    if (key === null) return undefined;
    if (secondsLeft <= 0) {
      onClose();
      return undefined;
    }
    const timer = setTimeout(() => setSecondsLeft((left) => left - 1), SECOND_MS);
    return () => clearTimeout(timer);
  }, [key, secondsLeft, onClose]);

  const show = (): void => reveal.mutate({ id: provider.id, currentPassword: password }, {
    onSuccess: (response) => { setPassword(""); setSecondsLeft(KEY_REVEAL_SECONDS); setKey(response.apiKey); },
    onError: (error) => showToast(error instanceof ApiError && error.code === "AI_REAUTH_FAILED"
      ? copy.REAUTH_FAILED : getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });
  const copyKey = (): void => {
    if (key === null) return;
    void navigator.clipboard.writeText(key).then(() => showToast(copy.COPIED, { tone: "success" }));
  };

  return (
    <Modal open onClose={onClose} title={fill(copy.VIEW_KEY_TITLE, { name: provider.name })}
      footer={
        <div className="flex w-full justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>{copy.CANCEL}</Button>
          {key === null ? (
            <Button onClick={show} isLoading={reveal.isPending} disabled={password === ""}>{copy.SHOW}</Button>
          ) : (
            <Button onClick={copyKey}>{copy.COPY}</Button>
          )}
        </div>
      }>
      {key === null ? (
        <div className="space-y-3">
          <p className="text-sm text-[var(--ink-secondary)]">{copy.VIEW_KEY_HINT}</p>
          <PasswordInput label={copy.PASSWORD} value={password} autoComplete="current-password"
            onChange={(event) => setPassword(event.target.value)} />
        </div>
      ) : (
        <div className="space-y-2">
          <p className="select-all break-all rounded-lg bg-[var(--surface-subtle)] px-3.5 py-3 font-mono text-sm text-[var(--ink-primary)]">
            {key}
          </p>
          <p className="text-xs text-[var(--ink-muted)]">{fill(copy.KEY_HIDES, { seconds: secondsLeft })}</p>
        </div>
      )}
    </Modal>
  );
};
