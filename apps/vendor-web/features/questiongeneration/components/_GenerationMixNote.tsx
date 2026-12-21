"use client";

import type { ReactElement } from "react";
import type { QuestionGenerationCefrMix } from "@pte/api-client";
import { Button } from "@pte/ui";
import type { GenerationSelectionState } from "../hooks/useGenerationSelection";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";
import type { CefrShare } from "../utils/generationMix";

interface GenerationMixNoteProps {
  mix: QuestionGenerationCefrMix;
  shares: readonly CefrShare[];
  messages: DialogMessages;
  /** The default level the rows use on one level. */
  defaultLevel: string;
  /** True while the mix owns the levels; false after "use the default level", when the note offers the mix back. */
  isSpread: boolean;
  onToggle: () => void;
}

/** Says which template's CEFR mix the "full exam" preset spread the questions over, with the way back to one level. */
export const GenerationMixNote = ({
  mix,
  shares,
  messages,
  defaultLevel,
  isSpread,
  onToggle,
}: GenerationMixNoteProps): ReactElement => (
  <div className="rounded-md bg-[var(--surface-subtle)] px-3 py-2">
    <p className="text-xs text-[var(--ink-secondary)]">
      {formatMessage(messages.mixNote, {
        name: mix.templateName,
        version: mix.templateVersion,
        mix: shares.map((share) => `${share.level} ${share.percent}%`).join(" · "),
      })}{" "}
      {formatMessage(isSpread ? messages.mixDefaultIgnored : messages.mixDefaultUsed, { level: defaultLevel })}
    </p>
    <Button size="sm" variant="secondary" className="mt-1.5" onClick={onToggle}>
      {isSpread ? messages.mixSingleLevel : messages.mixUseTemplate}
    </Button>
  </div>
);

interface MixSlotProps {
  mix: QuestionGenerationCefrMix | null;
  shares: readonly CefrShare[];
  state: GenerationSelectionState;
  messages: DialogMessages;
}

/**
 * The note sits by the table whose levels it explains: while the template mix owns them (with the way to one level),
 * and after "use the default level" (with the way back to the mix) until the table is rewritten by another shortcut.
 */
export const GenerationMixSlot = ({ mix, shares, state, messages }: MixSlotProps): ReactElement | null => {
  const { selection } = state;
  const isSpread = selection.spreadByMix === true && !selection.mixEdited;
  const isDropped = selection.mixDropped === true && !selection.spreadByMix && selection.rows.length > 0;
  if (!mix || shares.length === 0 || (!isSpread && !isDropped)) return null;
  return (
    <GenerationMixNote
      mix={mix}
      shares={shares}
      messages={messages}
      defaultLevel={selection.defaultCefr}
      isSpread={isSpread}
      onToggle={isSpread ? state.singleLevel : () => state.applyMix(shares)}
    />
  );
};
