"use client";

import { useState, type ReactElement } from "react";
import { ResetPasswordForm, useSessionManager, useToast } from "@pte/ui";
import { refreshAuth, decodeAccessTokenClaims } from "@pte/api-client";
import { useChangePassword } from "../api";
import { getAuthFailureMessage } from "../authErrors";
import { useAuthCopy } from "../hooks/useAuthCopy";
import { apiClient } from "@/lib/apiClient";

interface FirstPasswordChangeProps {
  /** The temporary password just used to sign in, so the person does not type it again. */
  currentPassword: string;
  onChanged: () => void;
  onBack: () => void;
}

/** Shown in place of the sign-in form when the account still has a temporary password. */
export const FirstPasswordChange = ({ currentPassword, onChanged, onBack }: FirstPasswordChangeProps): ReactElement => {
  const { session, saveSession } = useSessionManager();
  const mutation = useChangePassword();
  const { showToast } = useToast();
  const [error, setError] = useState<string>();
  const { firstPassword: FIRST_PASSWORD_TEXT, locale, errorText } = useAuthCopy();

  const handleSubmit = async (newPassword: string): Promise<void> => {
    setError(undefined);
    try {
      await mutation.mutateAsync({ currentPassword, newPassword, refreshToken: session?.refreshToken });

      // Refresh tokens to get new access token with mustChangePassword=false
      if (session?.refreshToken) {
        const refreshResponse = await refreshAuth(apiClient, { refreshToken: session.refreshToken });
        const claims = decodeAccessTokenClaims(refreshResponse.accessToken);
        saveSession({
          ...session,
          accessToken: refreshResponse.accessToken,
          refreshToken: refreshResponse.refreshToken || session.refreshToken,
          mustChangePassword: refreshResponse.mustChangePassword ?? false,
          expiresAt: claims?.expiresAt,
        });
      } else if (session) {
        saveSession({ ...session, mustChangePassword: false });
      }

      showToast(FIRST_PASSWORD_TEXT.success, { tone: "success" });
      onChanged();
    } catch (failure) {
      setError(getAuthFailureMessage(failure, FIRST_PASSWORD_TEXT.failed, locale, errorText, {
        required: FIRST_PASSWORD_TEXT.required,
        tooShort: FIRST_PASSWORD_TEXT.tooShort,
        edgeSpaces: FIRST_PASSWORD_TEXT.edgeSpaces,
        tooLong: FIRST_PASSWORD_TEXT.tooLong,
      }));
    }
  };

  return (
    <ResetPasswordForm
      text={FIRST_PASSWORD_TEXT}
      hasToken
      onSubmit={handleSubmit}
      error={error}
      footer={
        <button
          type="button"
          onClick={onBack}
          disabled={mutation.isPending}
          className="self-center text-sm font-semibold text-[var(--brand-ink)] hover:underline"
        >
          {FIRST_PASSWORD_TEXT.backToLogin}
        </button>
      }
    />
  );
};
