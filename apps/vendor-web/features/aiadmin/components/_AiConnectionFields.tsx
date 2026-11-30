"use client";

import type { ReactElement } from "react";
import type { AiFeature, AiProviderResponse } from "@pte/api-client";
import { Select } from "@pte/ui";
import { fill, followsExam, type AiConfigCopy } from "../aiConfigConstants";
import { suggestedModel } from "../aiProviderPresets";
import { ModelInput } from "./_ModelInput";

/** What a text feature points at: a provider from the Providers list and one of its models. */
export interface AiConnectionChoice {
  providerId: string;
  model: string;
}

interface AiConnectionFieldsProps {
  /** The feature whose model is picked; it decides the suggestion and the text/picture filter. */
  feature: AiFeature;
  choice: AiConnectionChoice;
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
  onChange: (choice: AiConnectionChoice) => void;
}

/**
 * Picks one of the providers already set up under Providers, shows its URL and key (read-only, they are managed
 * there), and the model. Picking a provider fills in the model its service suggests.
 */
export const AiConnectionFields = ({ feature, choice, providers, copy, onChange }: AiConnectionFieldsProps): ReactElement => {
  const usable = providers.filter((provider) => provider.kind === "OPENAI_COMPATIBLE");
  const provider = usable.find((candidate) => candidate.id === choice.providerId);
  const optional = followsExam(feature);
  const options = usable.map((candidate) => ({ value: candidate.id, label: candidate.name }));

  const chooseProvider = (providerId: string): void => {
    const chosen = usable.find((candidate) => candidate.id === providerId);
    onChange({ providerId, model: suggestedModel(feature, chosen) ?? choice.model });
  };

  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-1">
        <Select label={copy.PROVIDER} value={choice.providerId} placeholder={optional ? copy.SAME_AS_EXAM : copy.NOT_SET}
          options={optional ? [{ value: "", label: copy.SAME_AS_EXAM }, ...options] : options}
          onChange={(event) => chooseProvider(event.target.value)} />
        {optional ? <p className="text-xs text-[var(--ink-muted)]">{copy.SAME_AS_EXAM_HINT}</p> : null}
        {provider ? (
          <p className="break-all font-mono text-xs text-[var(--ink-muted)]">
            {provider.baseUrl} · {provider.keySet ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY}
          </p>
        ) : null}
        {usable.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)]">{fill(copy.NO_PROVIDER_OF_KIND, { kind: copy.KIND_OPENAI_COMPATIBLE })}</p>
        ) : null}
      </div>
      {optional && !provider ? null : <ModelInput label={copy.MODEL} feature={feature} providerId={provider?.id ?? null} target={provider}
        value={choice.model} copy={copy} onChange={(model) => onChange({ ...choice, model })} />}
    </div>
  );
};
