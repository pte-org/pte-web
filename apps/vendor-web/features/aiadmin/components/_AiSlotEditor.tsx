"use client";

import { useState, type ReactElement } from "react";
import { getUserFacingApiErrorMessage, type AiFeature, type AiFeatureBindingResponse, type AiProviderResponse } from "@pte/api-client";
import { Button, Select, useToast } from "@pte/ui";
import { useBindAiFeature } from "../aiConfigApi";
import { MODEL_NAME_PATTERN, fill, followsExam, requiredKind, takesModel, type AiConfigCopy } from "../aiConfigConstants";
import { ModelInput } from "./_ModelInput";

interface AiSlotEditorProps {
  feature: AiFeature;
  binding: AiFeatureBindingResponse | undefined;
  providers: readonly AiProviderResponse[];
  /** The generator's provider, whose models the picture row lists. */
  generatorProviderId: string | null;
  copy: AiConfigCopy;
  onDone: () => void;
}

/**
 * Picks a stored provider for Kokoro and Azure (no model), or only the model for pictures, which reuse the
 * generator's connection.
 */
export const AiSlotEditor = ({ feature, binding, providers, generatorProviderId, copy, onDone }: AiSlotEditorProps): ReactElement => {
  const [providerId, setProviderId] = useState(binding?.providerId ?? "");
  const [model, setModel] = useState(binding?.model ?? "");
  const bind = useBindAiFeature();
  const { showToast } = useToast();
  const pictureOnly = feature === "GENERATION_PICTURE";
  const withModel = takesModel(feature);
  const kind = requiredKind(feature);
  const optional = followsExam(feature);
  const listed = providers.filter((provider) => provider.kind === kind)
    .map((provider) => ({ value: provider.id, label: provider.name }));
  const options = optional ? [{ value: "", label: copy.SAME_AS_EXAM }, ...listed] : listed;
  const generator = providers.find((provider) => provider.id === generatorProviderId);
  const valid = (pictureOnly || optional || providerId !== "") && (!withModel || MODEL_NAME_PATTERN.test(model.trim()));

  const save = (): void => bind.mutate(
    { feature, body: { providerId: pictureOnly ? null : providerId || null, model: withModel ? model.trim() : null } },
    {
      onSuccess: () => { showToast(copy.SAVED, { tone: "success" }); onDone(); },
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, copy.SAVE_ERROR), { tone: "error" }),
    },
  );

  return (
    <div className="space-y-3 pt-2">
      <div className="grid gap-3 md:grid-cols-2">
        {pictureOnly ? null : <Select label={copy.PROVIDER} options={options} value={providerId}
          placeholder={optional ? copy.SAME_AS_EXAM : copy.NOT_SET} onChange={(event) => setProviderId(event.target.value)} />}
        {withModel ? <ModelInput label={copy.MODEL} feature={feature} providerId={generator?.id ?? null}
          target={generator} value={model} copy={copy} onChange={setModel} /> : null}
        {!pictureOnly && listed.length === 0 ? (
          <p className="text-xs text-[var(--ink-muted)] md:col-span-2">
            {fill(copy.NO_PROVIDER_OF_KIND, { kind: copy[`KIND_${kind}`] })}
          </p>
        ) : null}
      </div>
      <div className="flex justify-end gap-2">
        <Button size="sm" variant="secondary" onClick={onDone} disabled={bind.isPending}>{copy.CANCEL}</Button>
        <Button size="sm" onClick={save} isLoading={bind.isPending} disabled={!valid}>{copy.SAVE}</Button>
      </div>
    </div>
  );
};
