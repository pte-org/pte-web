"use client";

import { useId, type ReactElement } from "react";
import { Input } from "@pte/ui";
import { useAiProviderModels } from "../aiConfigApi";
import { MODEL_NAME_PATTERN, type AiConfigCopy } from "../aiConfigConstants";

interface ModelInputProps {
  label: string;
  /** The provider whose model list is offered as suggestions; null offers none. */
  providerId: string | null;
  value: string;
  copy: AiConfigCopy;
  onChange: (value: string) => void;
}

/** A model name typed freely, with the provider's listed models suggested when it lists them. */
export const ModelInput = ({ label, providerId, value, copy, onChange }: ModelInputProps): ReactElement => {
  const listId = useId();
  const models = useAiProviderModels(providerId);
  const invalid = value.trim() !== "" && !MODEL_NAME_PATTERN.test(value.trim());
  return (
    <>
      <Input label={label} value={value} list={listId} error={invalid ? copy.MODEL_INVALID : undefined}
        onChange={(event) => onChange(event.target.value)} />
      <datalist id={listId}>
        {(models.data?.available ? models.data.models : []).map((model) => <option key={model} value={model} />)}
      </datalist>
    </>
  );
};
