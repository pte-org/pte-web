"use client";

import { useState } from "react";
import type { AiProbeResponse, AiProviderRequest, AiProviderResponse, AiProviderTestRequest } from "@pte/api-client";
import { AZURE_SPEECH_REGIONS, type AiProviderPreset } from "../aiProviderPresets";

export interface ProviderDraft {
  name: string;
  baseUrl: string;
  region: string;
  apiKey: string;
  testModel: string;
}

export interface ProviderForm {
  draft: ProviderDraft;
  preset: AiProviderPreset;
  set: <K extends keyof ProviderDraft>(field: K, value: ProviderDraft[K]) => void;
  /** The address is typed by the admin only for Kokoro and a custom gateway; the presets fill it in. */
  typesAddress: boolean;
  /** Enough is filled in to check the connection. */
  testable: boolean;
  /** A new address, region or key: it must pass the check before it can be saved. */
  sensitive: boolean;
  probe: AiProbeResponse | null;
  setProbe: (probe: AiProbeResponse | null) => void;
  /** Something differs from the stored provider (always true for a new one). */
  changed: boolean;
  /** The server said another provider already has this name; cleared once the name is edited. */
  nameTaken: boolean;
  markNameTaken: () => void;
  canSave: boolean;
  toRequest: () => AiProviderRequest;
  toTest: () => AiProviderTestRequest;
}

const blankOrNull = (value: string): string | null => (value.trim() === "" ? null : value.trim());

const initial = (provider: AiProviderResponse | null, preset: AiProviderPreset): ProviderDraft => ({
  name: provider?.name ?? preset.label,
  baseUrl: provider?.baseUrl ?? preset.baseUrl ?? "",
  region: provider?.region ?? (preset.kind === "AZURE_SPEECH" ? AZURE_SPEECH_REGIONS[0] : ""),
  apiKey: "",
  testModel: preset.testModel ?? "",
});

/** Form state of the provider dialog; the key is write-only, so an empty key field keeps the stored one. */
export function useProviderForm(provider: AiProviderResponse | null, preset: AiProviderPreset): ProviderForm {
  const [draft, setDraft] = useState<ProviderDraft>(() => initial(provider, preset));
  const [probe, setProbe] = useState<AiProbeResponse | null>(null);
  const [takenName, setTakenName] = useState<string | null>(null);
  const azure = preset.kind === "AZURE_SPEECH";
  const typesAddress = !azure && preset.baseUrl === null;
  const sensitive = provider === null || draft.apiKey !== ""
    || draft.baseUrl.trim() !== (provider.baseUrl ?? "") || draft.region.trim() !== (provider.region ?? "");
  const located = azure ? draft.region.trim() !== "" : draft.baseUrl.trim() !== "";
  // Kokoro may run without a key; every other service needs one before the first check.
  const keyed = draft.apiKey !== "" || provider?.keySet === true || preset.kind === "KOKORO";
  // An OpenAI-compatible service is checked with a model, so the check waits until one is named.
  const modelNamed = preset.kind !== "OPENAI_COMPATIBLE" || draft.testModel.trim() !== "";
  const testable = located && keyed && modelNamed;
  const changed = provider === null || sensitive || draft.name.trim() !== provider.name;
  const nameTaken = takenName !== null && draft.name.trim().toLowerCase() === takenName;
  const canSave = changed && !nameTaken && draft.name.trim() !== "" && located && (!sensitive || probe?.ok === true);

  return {
    draft,
    preset,
    set: (field, value) => {
      setDraft((current) => ({ ...current, [field]: value }));
      // A changed connection field invalidates the last check; the name does not.
      if (field !== "name") setProbe(null);
    },
    typesAddress,
    changed,
    nameTaken,
    markNameTaken: () => setTakenName(draft.name.trim().toLowerCase()),
    testable,
    sensitive,
    probe,
    setProbe,
    canSave,
    toRequest: () => ({
      name: draft.name.trim(),
      kind: preset.kind,
      baseUrl: azure ? null : draft.baseUrl.trim(),
      region: azure ? draft.region.trim() : null,
      apiKey: draft.apiKey === "" ? null : draft.apiKey.trim(),
      testModel: blankOrNull(draft.testModel),
    }),
    toTest: () => ({
      providerId: provider?.id ?? null,
      kind: preset.kind,
      baseUrl: azure ? null : blankOrNull(draft.baseUrl),
      region: azure ? blankOrNull(draft.region) : null,
      apiKey: draft.apiKey === "" ? null : draft.apiKey.trim(),
      model: blankOrNull(draft.testModel),
    }),
  };
}
