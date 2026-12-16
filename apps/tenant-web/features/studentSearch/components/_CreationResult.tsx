"use client";

import type { ReactElement } from "react";
import { Alert, Button, CredentialDisplay } from "@pte/ui";
import { SkippedRowsReport } from "@/features/examoperations/components/SkippedRowsReport";
import { downloadCredentials } from "@/features/examoperations/downloadCredentials";
import type { CreatedAccount, SkippedRow } from "@/features/examoperations/types";
import { useManageStudentsText } from "../hooks/useManageStudentsText";

export interface CreationResultData {
  created: CreatedAccount[];
  skipped: SkippedRow[];
}

/** What was created and skipped, with the one-time passwords of the new accounts. */
export const CreationResult = ({ result }: { result: CreationResultData }): ReactElement => {
  const MANAGE_STUDENTS_TEXT = useManageStudentsText();
  return (
    <div className="flex flex-col gap-3">
      <Alert tone={result.created.length > 0 ? "success" : "warning"}>
        {result.created.length > 0
          ? MANAGE_STUDENTS_TEXT.accountsCreated(result.created.length)
          : MANAGE_STUDENTS_TEXT.noAccountsCreated}
      </Alert>
      <SkippedRowsReport rows={result.skipped} />
      {result.created.length > 0 && (
        <div className="flex flex-col gap-3">
          <div>
            <h3 className="text-sm font-semibold text-gray-900">
              {MANAGE_STUDENTS_TEXT.credentialsTitle}
            </h3>
            <p className="mt-1 text-xs text-gray-600">
              {MANAGE_STUDENTS_TEXT.credentialsDescription}
            </p>
          </div>
          <div className="flex flex-col gap-3">
            {result.created.map((account) => (
              <CredentialDisplay
                key={account.publicId}
                credential={account.generatedPassword}
                label={MANAGE_STUDENTS_TEXT.credentialLabel(account.fullName, account.username)}
              />
            ))}
          </div>
          <div>
            <Button
              type="button"
              variant="secondary"
              onClick={() => downloadCredentials(result.created)}
            >
              {MANAGE_STUDENTS_TEXT.downloadCredentials}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
