"use client";

import { useState, type ReactElement } from "react";
import type { AiFeature, AiProviderKind } from "@pte/api-client";
import { Button, Input, Select } from "@pte/ui";
import { MODEL_NAME_PATTERN, fill, type AiConfigCopy } from "../aiConfigConstants";
import { modelsFor, suggestedModel } from "../aiProviderPresets";
import { useAiProviderModels } from "../aiConfigApi";

interface ModelInputProps {
  label: string;
  feature: AiFeature;
  /** The stored provider whose models are listed; null lists none (an address not saved yet). */
  providerId: string | null;
  /** The provider's kind and address, which decide the suggested model. */
  target: { kind: AiProviderKind; baseUrl: string | null } | undefined;
  value: string;
  copy: AiConfigCopy;
  onChange: (value: string) => void;
}

/** The suggested model first, then the provider's other models able to do this job, then the current value. */
const modelOptions = (feature: AiFeature, target: ModelInputProps["target"], listed: readonly string[],
  value: string, copy: AiConfigCopy): { value: string; label: string }[] => {
  const suggestion = suggestedModel(feature, target);
  const names = [suggestion, ...modelsFor(feature, listed), value.trim()]
    .filter((name): name is string => Boolean(name));
  return [...new Set(names)].map((name) => ({
    value: name,
    label: name === suggestion ? fill(copy.SUGGESTED, { model: name }) : name,
  }));
};

/**
 * A model picked from the provider's own list, with the suggested one marked. A provider that does not list its
 * models, or an admin who wants an unlisted one, gets a text field instead.
 */
export const ModelInput = ({ label, feature, providerId, target, value, copy, onChange }: ModelInputProps): ReactElement => {
  const [typing, setTyping] = useState(false);
  const models = useAiProviderModels(providerId);
  const listed = models.data?.available ? models.data.models : [];
  const options = modelOptions(feature, target, listed, value, copy);
  const canPick = options.length > 0 && !typing;
  const invalid = value.trim() !== "" && !MODEL_NAME_PATTERN.test(value.trim());
  return (
    <div className="space-y-1">
      {/* The label sits on its own line so the switch between list and typing can stand at its right. */}
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-medium text-[var(--ink-primary)]">{label}</span>
        {options.length > 0 ? (
          <Button size="sm" variant="ghost" onClick={() => setTyping(!typing)}>
            {typing ? copy.PICK_MODEL : copy.TYPE_MODEL}
          </Button>
        ) : null}
      </div>
      {canPick ? (
        <Select aria-label={label} options={options} value={value} placeholder={copy.NOT_SET}
          onChange={(event) => onChange(event.target.value)} />
      ) : (
        <Input aria-label={label} value={value} error={invalid ? copy.MODEL_INVALID : undefined}
          onChange={(event) => onChange(event.target.value)} />
      )}
    </div>
  );
};
