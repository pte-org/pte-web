import type { ReactElement } from "react";
import type { AiProviderResponse } from "@pte/api-client";
import { Input, PasswordInput, Select } from "@pte/ui";
import { AI_PROVIDER_KINDS, fill, type AiConfigCopy } from "../aiConfigConstants";
import type { ProviderForm } from "../hooks/useProviderForm";

interface AiProviderFieldsProps {
  form: ProviderForm;
  provider: AiProviderResponse | null;
  copy: AiConfigCopy;
}

/** The provider fields: the type is fixed once created, Azure takes a region and the others an https address. */
export const AiProviderFields = ({ form, provider, copy }: AiProviderFieldsProps): ReactElement => {
  const { draft, set } = form;
  const keyHint = provider?.keySet ? fill(copy.API_KEY_KEEP, { last4: provider.keyLast4 ?? "" })
    : provider ? copy.API_KEY_NONE : undefined;
  return (
    <div className="space-y-4">
      <Input label={copy.NAME} value={draft.name} required onChange={(event) => set("name", event.target.value)} />
      <Select label={copy.KIND} value={draft.kind} disabled={provider !== null}
        options={AI_PROVIDER_KINDS.map((kind) => ({ value: kind, label: copy[`KIND_${kind}`] }))}
        onChange={(event) => {
          const kind = AI_PROVIDER_KINDS.find((candidate) => candidate === event.target.value);
          if (kind) set("kind", kind);
        }} />
      {draft.kind === "AZURE_SPEECH" ? (
        <Input label={copy.REGION} value={draft.region} onChange={(event) => set("region", event.target.value)} />
      ) : (
        <Input label={copy.BASE_URL} type="url" value={draft.baseUrl} onChange={(event) => set("baseUrl", event.target.value)} />
      )}
      <PasswordInput label={copy.API_KEY} value={draft.apiKey} autoComplete="off" helperText={keyHint}
        onChange={(event) => set("apiKey", event.target.value)} />
      {draft.kind === "OPENAI_COMPATIBLE" ? (
        <Input label={copy.TEST_MODEL} value={draft.testModel} onChange={(event) => set("testModel", event.target.value)} />
      ) : null}
      {form.sensitive ? (
        <PasswordInput label={copy.PASSWORD} value={draft.currentPassword} autoComplete="current-password"
          helperText={copy.PASSWORD_HINT} onChange={(event) => set("currentPassword", event.target.value)} />
      ) : null}
    </div>
  );
};
