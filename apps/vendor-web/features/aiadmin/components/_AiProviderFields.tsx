import type { ReactElement } from "react";
import Link from "next/link";
import type { AiProviderResponse } from "@pte/api-client";
import { Input, PasswordInput, Select } from "@pte/ui";
import { fill, type AiConfigCopy } from "../aiConfigConstants";
import { AZURE_SPEECH_REGIONS } from "../aiProviderPresets";
import type { ProviderForm } from "../hooks/useProviderForm";

interface AiProviderFieldsProps {
  form: ProviderForm;
  provider: AiProviderResponse | null;
  copy: AiConfigCopy;
  /** Runs the connection check; called when the admin leaves a connection field. */
  onCheck: () => void;
}

/** Name and key for a known service; the address and test model only for Kokoro and a custom gateway. */
export const AiProviderFields = ({ form, provider, copy, onCheck }: AiProviderFieldsProps): ReactElement => {
  const { draft, set, preset } = form;
  const keyHint = provider?.keySet ? fill(copy.API_KEY_KEEP, { last4: provider.keyLast4 ?? "" }) : copy.KEY_HINT;
  return (
    <div className="space-y-4">
      <Input label={copy.NAME} value={draft.name} required error={form.nameTaken ? copy.NAME_TAKEN : undefined}
        onChange={(event) => set("name", event.target.value)} />
      {preset.kind === "AZURE_SPEECH" ? (
        <Select label={copy.REGION} value={draft.region}
          options={AZURE_SPEECH_REGIONS.map((region) => ({ value: region, label: region }))}
          onChange={(event) => set("region", event.target.value)} />
      ) : null}
      {form.typesAddress ? (
        <Input label={copy.BASE_URL} type="url" value={draft.baseUrl} onBlur={onCheck}
          onChange={(event) => set("baseUrl", event.target.value)} />
      ) : null}
      <div className="space-y-1">
        <PasswordInput label={copy.API_KEY} value={draft.apiKey} autoComplete="off" helperText={keyHint} onBlur={onCheck}
          onChange={(event) => set("apiKey", event.target.value)} />
        {preset.keyUrl ? (
          <Link href={preset.keyUrl} target="_blank" rel="noopener noreferrer"
            className="text-xs text-[var(--action)] hover:underline">{copy.GET_KEY} ↗</Link>
        ) : null}
      </div>
      {preset.id === "custom" ? (
        <Input label={copy.TEST_MODEL} value={draft.testModel} onBlur={onCheck} helperText={copy.TEST_MODEL_HINT}
          onChange={(event) => set("testModel", event.target.value)} />
      ) : null}
    </div>
  );
};
