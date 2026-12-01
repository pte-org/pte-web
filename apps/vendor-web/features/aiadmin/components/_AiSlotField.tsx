"use client";

import type { ReactElement } from "react";
import type { AiFeature, AiProviderResponse } from "@pte/api-client";
import { Select } from "@pte/ui";
import { MODEL_ONLY_OF, fill, requiredKind, takesModel, type AiConfigCopy } from "../aiConfigConstants";
import { suggestedModel } from "../aiProviderPresets";
import type { SlotDraft } from "../hooks/useCardDraft";
import { AiPictureTest } from "./_AiPictureTest";
import { ModelInput } from "./_ModelInput";

interface AiSlotFieldProps {
  feature: AiFeature;
  slot: SlotDraft;
  /** For a picture slot: the provider of the slot it draws with (the question writer, the backup). */
  sourceProviderId: string | null;
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
  onChange: (slot: SlotDraft) => void;
}

const HINT = "text-xs text-[var(--ink-muted)]";

/**
 * Edits one feature: a provider from the Providers list (with its address and masked key below) and its model.
 * Picking a provider fills in the model its service suggests; a picture slot only picks a model.
 */
export const AiSlotField = ({ feature, slot, sourceProviderId, providers, copy, onChange }: AiSlotFieldProps): ReactElement => {
  const label = copy[`FEATURE_${feature}`];
  const kind = requiredKind(feature);
  const listed = providers.filter((provider) => provider.kind === kind);

  if (MODEL_ONLY_OF[feature]) {
    const source = providers.find((provider) => provider.id === sourceProviderId);
    return (
      <div className="space-y-1">
        <ModelInput label={label} feature={feature} providerId={source?.id ?? null} target={source} value={slot.model}
          copy={copy} onChange={(model) => onChange({ ...slot, model })} />
        <p className={HINT}>{feature === "BACKUP_PICTURE" ? copy.BACKUP_PICTURE_HINT : copy.PICTURE_HINT}</p>
        <AiPictureTest providerId={source?.id ?? null} model={slot.model} copy={copy} />
      </div>
    );
  }

  const provider = listed.find((candidate) => candidate.id === slot.providerId);
  const options = listed.map((candidate) => ({ value: candidate.id, label: candidate.name }));
  const choose = (providerId: string): void => onChange({
    providerId,
    model: suggestedModel(feature, listed.find((candidate) => candidate.id === providerId)) ?? slot.model,
  });

  return (
    <div className="space-y-3">
      <div className="space-y-1">
        <Select label={label} value={slot.providerId} placeholder={copy.NOT_SET} options={options}
          onChange={(event) => choose(event.target.value)} />
        {provider ? (
          <p className="break-all font-mono text-xs text-[var(--ink-muted)]">
            {provider.baseUrl ?? provider.region} · {provider.keySet
              ? fill(copy.KEY_SUMMARY, { last4: provider.keyLast4 ?? "" }) : copy.NO_KEY}
          </p>
        ) : null}
        {listed.length === 0 ? <p className={HINT}>{fill(copy.NO_PROVIDER_OF_KIND, { kind: copy[`KIND_${kind}`] })}</p> : null}
      </div>
      {takesModel(feature) && provider ? (
        <ModelInput label={copy.MODEL} feature={feature} providerId={provider.id} target={provider} value={slot.model}
          copy={copy} onChange={(model) => onChange({ ...slot, model })} />
      ) : null}
    </div>
  );
};
