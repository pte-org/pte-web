"use client";

import type { ReactElement } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { Input, Select } from "@pte/ui";
import { CHAT_DAILY_LIMIT_MAX, CHAT_DAILY_LIMIT_MIN, fill, type AiCardExtra, type AiConfigCopy } from "../aiConfigConstants";
import type { CardDraft, CardSettings } from "../hooks/useCardDraft";

const AZURE = "azure";
const MODEL = "model";

/** The two ways practice speaking can be marked, named by their providers. */
const speechChoices = (bindings: readonly AiFeatureBindingResponse[], providers: readonly AiProviderResponse[],
  practiceProviderId: string, copy: AiConfigCopy): { model: string; azure: string } => {
  const find = (feature: string): AiFeatureBindingResponse | undefined =>
    bindings.find((binding) => binding.feature === feature);
  const practice = providers.find((provider) => provider.id === practiceProviderId);
  const exam = find("SCORING_TEXT");
  return {
    model: practice?.name ?? exam?.providerName ?? copy.NOT_SET,
    azure: find("SCORING_AUDIO")?.providerName ?? copy.KIND_AZURE_SPEECH,
  };
};

/** A setting as read in the feature table: who marks practice speaking, or the chatbot's daily limit. */
export const extraValue = (extra: AiCardExtra, settings: CardSettings, bindings: readonly AiFeatureBindingResponse[],
  providers: readonly AiProviderResponse[], copy: AiConfigCopy): string => {
  if (extra === "chatLimit") {
    return settings.chatLimit === 0 ? copy.CHAT_DAILY_LIMIT_ZERO : fill(copy.CHAT_DAILY_LIMIT_VALUE, { count: settings.chatLimit });
  }
  const practiceId = bindings.find((binding) => binding.feature === "PRACTICE_SCORING_TEXT")?.providerId ?? "";
  const names = speechChoices(bindings, providers, practiceId, copy);
  return settings.practiceAzure ? names.azure : names.model;
};

interface AiExtraFieldProps {
  extra: AiCardExtra;
  draft: CardDraft;
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
}

/** A setting while editing, saved with the panel. */
export const AiExtraField = ({ extra, draft, bindings, providers, copy }: AiExtraFieldProps): ReactElement => {
  if (extra === "chatLimit") {
    return (
      <div>
        <Input label={copy.CHAT_DAILY_LIMIT} type="number" min={CHAT_DAILY_LIMIT_MIN} max={CHAT_DAILY_LIMIT_MAX}
          value={draft.chatLimit} helperText={copy.CHAT_DAILY_LIMIT_HINT}
          error={draft.chatLimitValid ? undefined : fill(copy.LIMIT_INVALID, { min: CHAT_DAILY_LIMIT_MIN, max: CHAT_DAILY_LIMIT_MAX })}
          onChange={(event) => draft.setChatLimit(event.target.value)} />
      </div>
    );
  }
  // The practice provider being edited alongside, else the saved one.
  const practiceId = draft.slots.PRACTICE_SCORING_TEXT?.providerId
    ?? bindings.find((binding) => binding.feature === "PRACTICE_SCORING_TEXT")?.providerId ?? "";
  const names = speechChoices(bindings, providers, practiceId, copy);
  return (
    <div className="space-y-1">
      <Select label={copy.PRACTICE_SPEECH} value={draft.practiceAzure ? AZURE : MODEL}
        options={[{ value: MODEL, label: names.model }, { value: AZURE, label: names.azure }]}
        onChange={(event) => draft.setPracticeAzure(event.target.value === AZURE)} />
      <p className="text-xs text-[var(--ink-muted)]">{copy.PRACTICE_SPEECH_HINT}</p>
    </div>
  );
};
