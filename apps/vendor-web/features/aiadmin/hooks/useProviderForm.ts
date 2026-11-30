"use client";

import { useState } from "react";
import type { AiProbeResponse, AiProviderKind, AiProviderRequest, AiProviderResponse, AiProviderTestRequest } from "@pte/api-client";

export interface ProviderDraft {
  name: string;
  kind: AiProviderKind;
  baseUrl: string;
  region: string;
  apiKey: string;
  testModel: string;
  currentPassword: string;
}

export interface ProviderForm {
  draft: ProviderDraft;
  set: <K extends keyof ProviderDraft>(field: K, value: ProviderDraft[K]) => void;
  /** A new address, region or key: the password and a passing test are needed before saving. */
  sensitive: boolean;
  probe: AiProbeResponse | null;
  setProbe: (probe: AiProbeResponse | null) => void;
  canSave: boolean;
  toRequest: () => AiProviderRequest;
  toTest: () => AiProviderTestRequest;
}

const blankOrNull = (value: string): string | null => (value.trim() === "" ? null : value.trim());

const initial = (provider: AiProviderResponse | null): ProviderDraft => ({
  name: provider?.name ?? "",
  kind: provider?.kind ?? "OPENAI_COMPATIBLE",
  baseUrl: provider?.baseUrl ?? "",
  region: provider?.region ?? "",
  apiKey: "",
  testModel: "",
  currentPassword: "",
});

/** Form state of the provider dialog; the key is write-only, so an empty key field keeps the stored one. */
export function useProviderForm(provider: AiProviderResponse | null): ProviderForm {
  const [draft, setDraft] = useState<ProviderDraft>(() => initial(provider));
  const [probe, setProbe] = useState<AiProbeResponse | null>(null);
  const azure = draft.kind === "AZURE_SPEECH";
  const sensitive = provider === null || draft.apiKey !== ""
    || draft.baseUrl.trim() !== (provider.baseUrl ?? "") || draft.region.trim() !== (provider.region ?? "");
  const located = azure ? draft.region.trim() !== "" : draft.baseUrl.trim() !== "";
  const canSave = draft.name.trim() !== "" && located
    && (!sensitive || (draft.currentPassword !== "" && probe?.ok === true));

  return {
    draft,
    set: (field, value) => {
      setDraft((current) => ({ ...current, [field]: value }));
      // A changed connection field invalidates the last test; the name and password do not.
      if (field !== "name" && field !== "currentPassword") setProbe(null);
    },
    sensitive,
    probe,
    setProbe,
    canSave,
    toRequest: () => ({
      name: draft.name.trim(),
      kind: draft.kind,
      baseUrl: azure ? null : draft.baseUrl.trim(),
      region: azure ? draft.region.trim() : null,
      apiKey: draft.apiKey === "" ? null : draft.apiKey,
      testModel: blankOrNull(draft.testModel),
      currentPassword: sensitive ? draft.currentPassword : null,
    }),
    toTest: () => ({
      providerId: provider?.id ?? null,
      kind: draft.kind,
      baseUrl: azure ? null : blankOrNull(draft.baseUrl),
      region: azure ? blankOrNull(draft.region) : null,
      apiKey: draft.apiKey === "" ? null : draft.apiKey,
      model: blankOrNull(draft.testModel),
    }),
  };
}
