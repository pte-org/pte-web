import type { ReactElement } from "react";
import type { AiConfigCopy } from "../aiConfigConstants";

interface PracticeSpeechFactProps {
  azure: boolean;
  copy: AiConfigCopy;
}

/** Who hears practice speaking; it is a switch, so it is changed on the Settings page with the other switches. */
export const PracticeSpeechFact = ({ azure, copy }: PracticeSpeechFactProps): ReactElement => (
  <div className="space-y-1 border-t border-[var(--shell-border)] pt-4">
    <span className="text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]">{copy.PRACTICE_SPEECH}</span>
    <p className="text-sm font-medium text-[var(--ink-primary)]">
      {azure ? copy.PRACTICE_SPEECH_AZURE : copy.PRACTICE_SPEECH_MODEL}
    </p>
    <p className="text-xs text-[var(--ink-muted)]">{copy.PRACTICE_SPEECH_HINT}</p>
  </div>
);
