"use client";

import { useState } from "react";
import type {
  AiFeature, AiFeatureBindingRequest, AiFeatureBindingResponse, AiProviderKind, AiProviderResponse, AiTextBackupRequest,
} from "@pte/api-client";
import {
  acceptedKinds,
  CHAT_DAILY_LIMIT_KEY,
  CHAT_DAILY_LIMIT_MAX,
  CHAT_DAILY_LIMIT_MIN,
  MODEL_NAME_PATTERN,
  OPTIONAL_FEATURES,
  PICTURE_FEATURE,
  TEXT_FEATURES,
  followsExam,
  takesModel,
  type AiRow,
} from "../aiConfigConstants";

/** One side of a feature: the main provider and model, or the backup's. */
export interface SlotDraft {
  providerId: string;
  model: string;
}

/** The settings edited alongside a feature: the chatbot's daily limit. */
export interface CardSettings {
  chatLimit: number;
}

/** Everything one Save sends: the feature's binding when it changed, the backup shared with every text feature, settings. */
export interface CardSavePlan {
  feature: AiFeature;
  binding: AiFeatureBindingRequest | null;
  textBackup: AiTextBackupRequest | null;
  settings: { key: string; value: string }[];
}

export interface CardDraft {
  main: SlotDraft;
  backup: SlotDraft;
  setMain: (slot: SlotDraft) => void;
  setBackup: (slot: SlotDraft) => void;
  /** Whether Save also puts this backup on every configured text feature; offered on text features only. */
  shareBackup: boolean;
  canShareBackup: boolean;
  /** Every configured text feature already has this backup, so the box shows ticked and Save has nothing to share. */
  backupSharedEverywhere: boolean;
  setShareBackup: (value: boolean) => void;
  chatLimit: string;
  setChatLimit: (value: string) => void;
  chatLimitValid: boolean;
  valid: boolean;
  dirty: boolean;
  plan: () => CardSavePlan;
}

const modelOk = (model: string): boolean => MODEL_NAME_PATTERN.test(model.trim());

type KindOf = (providerId: string) => AiProviderKind | undefined;

/**
 * Whether a feature's main and backup can be saved as they stand. Only the optional features may stay without a
 * provider, and then without a backup too; the picture's main side is a model only.
 */
export const draftValid = (feature: AiFeature, main: SlotDraft, backup: SlotDraft, kindOf: KindOf): boolean => {
  // A binding saved before the feature's kinds narrowed (a model on practice speaking) must be changed before saving.
  const kindOk = (slot: SlotDraft): boolean => {
    const kind = kindOf(slot.providerId);
    return kind === undefined || acceptedKinds(feature).includes(kind);
  };
  const sideOk = (slot: SlotDraft): boolean => kindOk(slot) && (!takesModel(kindOf(slot.providerId)) || modelOk(slot.model));
  const backupOk = backup.providerId === "" || sideOk(backup);
  if (feature === PICTURE_FEATURE) return modelOk(main.model) && backupOk;
  if (main.providerId === "") return OPTIONAL_FEATURES.includes(feature) && backup.providerId === "";
  return sideOk(main) && backupOk;
};

const chatLimitValid = (raw: string): boolean => {
  const value = Number(raw);
  return raw.trim() !== "" && Number.isInteger(value) && value >= CHAT_DAILY_LIMIT_MIN && value <= CHAT_DAILY_LIMIT_MAX;
};

const sameSlot = (a: SlotDraft, b: SlotDraft): boolean => a.providerId === b.providerId && a.model.trim() === b.model.trim();

/** Every text feature with a provider of its own already backs up on `backup`. */
export const sharedByEveryTextFeature = (bindings: readonly AiFeatureBindingResponse[], backup: SlotDraft): boolean =>
  bindings.filter((binding) => TEXT_FEATURES.includes(binding.feature) && binding.providerId)
    .every((binding) => binding.backupProviderId === backup.providerId
      && (binding.backupModel ?? "").trim() === backup.model.trim());

/** The model sent for one side: only an OpenAI-compatible provider (or the picture's main side) takes one. */
const modelOf = (slot: SlotDraft, kindOf: KindOf, always = false): string | null =>
  always || takesModel(kindOf(slot.providerId)) ? slot.model.trim() : null;

/** The editable state of one feature line, started from what is saved and turned into the call a Save needs. */
export function useCardDraft(row: AiRow, bindings: readonly AiFeatureBindingResponse[],
  providers: readonly AiProviderResponse[], settings: CardSettings): CardDraft {
  const { feature } = row;
  const own = bindings.find((candidate) => candidate.feature === feature);
  // An unset practice writing slot starts from the exam's scoring model, which is what answers for it today.
  const mainSource = followsExam(feature) && !own?.providerId
    ? bindings.find((candidate) => candidate.feature === "SCORING_TEXT") : own;
  const savedMain: SlotDraft = { providerId: mainSource?.providerId ?? "", model: mainSource?.model ?? "" };
  const savedBackup: SlotDraft = { providerId: own?.backupProviderId ?? "", model: own?.backupModel ?? "" };
  const [main, setMain] = useState(savedMain);
  const [backup, setBackup] = useState(savedBackup);
  const [chatLimit, setChatLimit] = useState(String(settings.chatLimit));
  const [shareBackup, setShareBackup] = useState(false);
  const kindOf: KindOf = (providerId) => providers.find((provider) => provider.id === providerId)?.kind;

  const bindingChanged = !sameSlot(main, savedMain) || !sameSlot(backup, savedBackup);
  const chatChanged = row.extra === "chatLimit" && chatLimit.trim() !== String(settings.chatLimit);
  const picture = feature === PICTURE_FEATURE;
  const canShareBackup = TEXT_FEATURES.includes(feature) && backup.providerId !== "" && modelOk(backup.model);
  const backupSharedEverywhere = canShareBackup && sharedByEveryTextFeature(bindings, backup);
  const sharing = shareBackup && canShareBackup && !backupSharedEverywhere;

  const plan = (): CardSavePlan => ({
    feature,
    binding: bindingChanged ? {
      providerId: picture || main.providerId === "" ? null : main.providerId,
      model: main.providerId === "" && !picture ? null : modelOf(main, kindOf, picture),
      backupProviderId: backup.providerId === "" ? null : backup.providerId,
      backupModel: backup.providerId === "" ? null : modelOf(backup, kindOf),
    } : null,
    textBackup: sharing ? { providerId: backup.providerId, model: backup.model.trim() } : null,
    settings: chatChanged ? [{ key: CHAT_DAILY_LIMIT_KEY, value: String(Number(chatLimit)) }] : [],
  });

  const limitOk = row.extra !== "chatLimit" || chatLimitValid(chatLimit);
  return {
    main,
    backup,
    setMain,
    setBackup,
    shareBackup: sharing || backupSharedEverywhere,
    canShareBackup,
    backupSharedEverywhere,
    setShareBackup,
    chatLimit,
    setChatLimit,
    chatLimitValid: chatLimitValid(chatLimit),
    valid: draftValid(feature, main, backup, kindOf) && limitOk,
    dirty: bindingChanged || chatChanged || sharing,
    plan,
  };
}
