"use client";

import type { ReactElement } from "react";
import type { QuestionGenerationCefrMix } from "@pte/api-client";
import { Button, Textarea } from "@pte/ui";
import type { GenerationSelectionState } from "../hooks/useGenerationSelection";
import type { DialogMessages } from "../messages/dialog.en";
import { formatMessage } from "../messages/useDialogMessages";
import type { CefrShare } from "../utils/generationMix";

interface GenerationMixNoteProps {
  mix: QuestionGenerationCefrMix;
  shares: readonly CefrShare[];
  messages: DialogMessages;
  /** The default level the rows would use if they were put back on one level. */
  defaultLevel: string;
  onSingleLevel: () => void;
}

/** Says which template's CEFR mix the "full exam" preset spread the questions over, with the way back to one level. */
export const GenerationMixNote = ({
  mix,
  shares,
  messages,
  defaultLevel,
  onSingleLevel,
}: GenerationMixNoteProps): ReactElement => (
  <div className="rounded-md bg-[var(--surface-subtle)] px-3 py-2">
    <p className="text-xs text-[var(--ink-secondary)]">
      {formatMessage(messages.mixNote, {
        name: mix.templateName,
        version: mix.templateVersion,
        mix: shares.map((share) => `${share.level} ${share.percent}%`).join(" · "),
      })}{" "}
      {formatMessage(messages.mixDefaultIgnored, { level: defaultLevel })}
    </p>
    <Button size="sm" variant="secondary" className="mt-1.5" onClick={onSingleLevel}>
      {messages.mixSingleLevel}
    </Button>
  </div>
);

interface MixSlotProps {
  mix: QuestionGenerationCefrMix | null;
  shares: readonly CefrShare[];
  state: GenerationSelectionState;
  messages: DialogMessages;
}

/** The note sits by the table whose levels it explains, only while the template mix still owns them. */
export const GenerationMixSlot = ({ mix, shares, state, messages }: MixSlotProps): ReactElement | null => {
  const { selection } = state;
  if (!mix || !selection.spreadByMix || selection.mixEdited) return null;
  return (
    <GenerationMixNote
      mix={mix}
      shares={shares}
      messages={messages}
      defaultLevel={selection.defaultCefr}
      onSingleLevel={state.singleLevel}
    />
  );
};

/** Topics for every task type that has none of its own: optional, so it closes the table instead of the side column. */
export const GenerationSharedTopics = ({
  state,
  messages,
}: Pick<MixSlotProps, "state" | "messages">): ReactElement => (
  <Textarea
    id="generation-shared-topics"
    label={messages.sharedTopicsLabel}
    helperText={messages.sharedTopicsHint}
    rows={3}
    value={state.selection.sharedTopicText}
    onChange={(event) => state.setShared({ sharedTopicText: event.target.value })}
  />
);
