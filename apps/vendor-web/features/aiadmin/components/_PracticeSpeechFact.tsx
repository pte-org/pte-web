"use client";

import type { ReactElement } from "react";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { Select, useToast } from "@pte/ui";
import { useSavePlatformSetting } from "../aiConfigApi";
import { PRACTICE_SPEECH_AZURE_KEY, type AiConfigCopy } from "../aiConfigConstants";

interface PracticeSpeechFactProps {
  azure: boolean;
  copy: AiConfigCopy;
}

const AZURE = "true";
const MODEL = "false";

/**
 * Who hears practice speaking: Azure (costly) or the practice scoring model. Exams always use Azure. Saved as soon
 * as it is picked; the same switch also sits on the Settings page.
 */
export const PracticeSpeechFact = ({ azure, copy }: PracticeSpeechFactProps): ReactElement => {
  const save = useSavePlatformSetting();
  const { showToast } = useToast();
  const choose = (value: string): void => save.mutate({ key: PRACTICE_SPEECH_AZURE_KEY, value }, {
    onSuccess: () => showToast(copy.SAVED, { tone: "success" }),
    onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
  });

  return (
    <div className="space-y-1 border-t border-[var(--shell-border)] pt-4 md:w-1/2">
      <Select label={copy.PRACTICE_SPEECH} value={azure ? AZURE : MODEL} disabled={save.isPending}
        options={[{ value: MODEL, label: copy.PRACTICE_SPEECH_MODEL }, { value: AZURE, label: copy.PRACTICE_SPEECH_AZURE }]}
        onChange={(event) => choose(event.target.value)} />
      <p className="text-xs text-[var(--ink-muted)]">{copy.PRACTICE_SPEECH_HINT}</p>
    </div>
  );
};
