"use client";

import type { ReactElement } from "react";
import type { AiFeature, AiProviderResponse } from "@pte/api-client";
import { GlobeIcon, KeyRoundIcon, Select } from "@pte/ui";
import { PICTURE_FEATURE, acceptedKinds, fill, takesModel, type AiConfigCopy } from "../aiConfigConstants";
import { suggestedModel } from "../aiProviderPresets";
import type { SlotDraft } from "../hooks/useCardDraft";
import { AiSlotTest, type AiTestMode } from "./_AiSlotTest";
import { ModelInput } from "./_ModelInput";

export type AiSlotSide = "main" | "backup";

interface AiSlotFieldProps {
  feature: AiFeature;
  side: AiSlotSide;
  slot: SlotDraft;
  /** For the picture's main side: the question writer's provider, which it draws with. */
  sourceProviderId: string | null;
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
  onChange: (slot: SlotDraft) => void;
}

const HINT = "text-xs text-[var(--ink-muted)]";

/** The picture is tried by drawing, practice speaking on a model by listening, everything else by a short chat. */
const testMode = (feature: AiFeature, provider: AiProviderResponse | undefined): AiTestMode => {
  if (feature === PICTURE_FEATURE) return "picture";
  if (feature === "PRACTICE_SCORING_AUDIO" && provider?.kind === "OPENAI_COMPATIBLE") return "audio";
  return "chat";
};

const ProviderSummary = ({ provider, copy }: { provider: AiProviderResponse; copy: AiConfigCopy }): ReactElement => (
  <div className="flex items-center justify-between gap-3 text-xs text-[var(--ink-muted)]">
    <span className="flex min-w-0 items-center gap-1.5">
      <GlobeIcon className="h-3.5 w-3.5 shrink-0" />
      <span className="truncate">{hostOf(provider.baseUrl) ?? provider.region}</span>
    </span>
    <span className="flex shrink-0 items-center gap-1.5">
      <KeyRoundIcon className="h-3.5 w-3.5" />
      {provider.keySet ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY}
    </span>
  </div>
);

/** The address shown without its scheme and path, which only repeat what every provider has. */
const hostOf = (url: string | null): string | null => {
  if (!url) return null;
  try {
    return new URL(url).host;
  } catch {
    return url;
  }
};

/**
 * Edits one side of a feature: a provider from the Providers list of a kind the feature accepts, its model when the
 * provider takes one, and a test. The picture's main side only picks a model: it draws with the question writer's
 * provider. A backup may be turned off.
 */
export const AiSlotField = ({ feature, side, slot, sourceProviderId, providers, copy, onChange }: AiSlotFieldProps): ReactElement => {
  if (feature === PICTURE_FEATURE && side === "main") {
    const source = providers.find((provider) => provider.id === sourceProviderId);
    return (
      <div className="space-y-1">
        <p className="text-sm text-[var(--ink-secondary)]">{fill(copy.PICTURE_PROVIDER, { name: source?.name ?? copy.NOT_SET })}</p>
        <ModelInput label={copy.PICTURE_MODEL} feature={feature} providerId={source?.id ?? null} target={source} value={slot.model}
          copy={copy} onChange={(model) => onChange({ ...slot, model })} />
        <p className={HINT}>{copy.PICTURE_HINT}</p>
        <AiSlotTest providerId={source?.id ?? null} model={slot.model} mode="picture" copy={copy} />
      </div>
    );
  }

  const kinds = acceptedKinds(feature);
  const listed = providers.filter((provider) => kinds.includes(provider.kind));
  const provider = listed.find((candidate) => candidate.id === slot.providerId);
  const backup = side === "backup";
  const options = [
    ...(backup ? [{ value: "", label: copy.BACKUP_OFF }] : []),
    ...listed.map((candidate) => ({ value: candidate.id, label: candidate.name })),
  ];
  const choose = (providerId: string): void => onChange({
    providerId,
    model: suggestedModel(feature, listed.find((candidate) => candidate.id === providerId)) ?? slot.model,
  });

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Select label={backup ? copy.BACKUP_PROVIDER : copy.PROVIDER} value={slot.providerId}
          placeholder={backup ? undefined : copy.NOT_SET} options={options} onChange={(event) => choose(event.target.value)} />
        {provider ? <ProviderSummary provider={provider} copy={copy} /> : null}
        {listed.length === 0 ? (
          <p className={HINT}>{fill(copy.NO_PROVIDER_OF_KIND, { kind: kinds.map((kind) => copy[`KIND_${kind}`]).join(" / ") })}</p>
        ) : null}
      </div>
      {provider && takesModel(provider.kind) ? (
        <ModelInput label={copy.MODEL} feature={feature} providerId={provider.id} target={provider} value={slot.model}
          copy={copy} onChange={(model) => onChange({ ...slot, model })} />
      ) : null}
      {provider ? (
        <AiSlotTest providerId={provider.id} model={takesModel(provider.kind) ? slot.model : null}
          mode={testMode(feature, provider)} copy={copy} />
      ) : null}
    </div>
  );
};
