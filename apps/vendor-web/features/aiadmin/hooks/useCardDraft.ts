"use client";

import { useState } from "react";
import type { AiBackupRequest, AiFeature, AiFeatureBindingResponse } from "@pte/api-client";
import {
  CHAT_DAILY_LIMIT_KEY,
  CHAT_DAILY_LIMIT_MAX,
  CHAT_DAILY_LIMIT_MIN,
  MODEL_NAME_PATTERN,
  MODEL_ONLY_OF,
  PRACTICE_SPEECH_AZURE_KEY,
  followsExam,
  takesModel,
  type AiEditTarget,
} from "../aiConfigConstants";

export interface SlotDraft {
  providerId: string;
  model: string;
}

/** The settings edited alongside the slots: the chatbot's daily limit and who marks practice speaking. */
export interface CardSettings {
  chatLimit: number;
  practiceAzure: boolean;
}

/** Everything one Save sends: changed feature slots, the backup when it changed, and changed settings. */
export interface CardSavePlan {
  features: { feature: AiFeature; providerId: string | null; model: string | null }[];
  backup: AiBackupRequest | null;
  settings: { key: string; value: string }[];
}

export interface CardDraft {
  slots: Partial<Record<AiFeature, SlotDraft>>;
  slot: (feature: AiFeature) => SlotDraft;
  setSlot: (feature: AiFeature, slot: SlotDraft) => void;
  chatLimit: string;
  setChatLimit: (value: string) => void;
  chatLimitValid: boolean;
  practiceAzure: boolean;
  setPracticeAzure: (value: boolean) => void;
  valid: boolean;
  dirty: boolean;
  plan: () => CardSavePlan;
}

const EMPTY: SlotDraft = { providerId: "", model: "" };
const modelOk = (model: string): boolean => MODEL_NAME_PATTERN.test(model.trim());

/** Whether a slot can be saved as it stands; empty is allowed where the slot has a meaning for it. */
export const slotValid = (feature: AiFeature, slot: SlotDraft): boolean => {
  if (MODEL_ONLY_OF[feature]) return feature === "BACKUP_PICTURE" && slot.model.trim() === "" ? true : modelOk(slot.model);
  if (!takesModel(feature)) return true;
  if (followsExam(feature) && slot.providerId === "") return true;
  return slot.providerId !== "" && modelOk(slot.model);
};

const chatLimitValid = (raw: string): boolean => {
  const value = Number(raw);
  return raw.trim() !== "" && Number.isInteger(value) && value >= CHAT_DAILY_LIMIT_MIN && value <= CHAT_DAILY_LIMIT_MAX;
};

const sameSlot = (a: SlotDraft, b: SlotDraft): boolean => a.providerId === b.providerId && a.model.trim() === b.model.trim();

/** The editable state of one card, started from what is saved and turned into the calls a Save needs. */
export function useCardDraft(target: AiEditTarget, bindings: readonly AiFeatureBindingResponse[], settings: CardSettings): CardDraft {
  const { features } = target;
  // An unset practice slot starts from the exam's scoring model, which is what answers for it today.
  const saved = (feature: AiFeature): SlotDraft => {
    const own = bindings.find((candidate) => candidate.feature === feature);
    const binding = followsExam(feature) && !own?.providerId
      ? bindings.find((candidate) => candidate.feature === "SCORING_TEXT") : own;
    return { providerId: binding?.providerId ?? "", model: binding?.model ?? "" };
  };
  const [slots, setSlots] = useState<Partial<Record<AiFeature, SlotDraft>>>(
    () => Object.fromEntries(features.map((feature) => [feature, saved(feature)])));
  const [chatLimit, setChatLimit] = useState(String(settings.chatLimit));
  const [practiceAzure, setPracticeAzure] = useState(settings.practiceAzure);

  const slot = (feature: AiFeature): SlotDraft => slots[feature] ?? EMPTY;
  const changed = features.filter((feature) => !sameSlot(slot(feature), saved(feature)));
  const chatChanged = chatLimit.trim() !== String(settings.chatLimit);
  const speechChanged = practiceAzure !== settings.practiceAzure;

  const plan = (): CardSavePlan => {
    const backupChanged = changed.some((feature) => feature === "BACKUP_TEXT" || feature === "BACKUP_PICTURE");
    const text = slot("BACKUP_TEXT");
    return {
      features: changed.filter((feature) => feature !== "BACKUP_TEXT" && feature !== "BACKUP_PICTURE").map((feature) => {
        const { providerId, model } = slot(feature);
        const bound = MODEL_ONLY_OF[feature] !== undefined || providerId !== "";
        return {
          feature,
          providerId: MODEL_ONLY_OF[feature] || providerId === "" ? null : providerId,
          model: takesModel(feature) && bound ? model.trim() : null,
        };
      }),
      backup: backupChanged
        ? { providerId: text.providerId, textModel: text.model.trim(), pictureModel: slot("BACKUP_PICTURE").model.trim() || null }
        : null,
      settings: [
        ...(chatChanged ? [{ key: CHAT_DAILY_LIMIT_KEY, value: String(Number(chatLimit)) }] : []),
        ...(speechChanged ? [{ key: PRACTICE_SPEECH_AZURE_KEY, value: String(practiceAzure) }] : []),
      ],
    };
  };

  const valid = features.every((feature) => slotValid(feature, slot(feature))) && chatLimitValid(chatLimit);
  return {
    slots,
    slot,
    setSlot: (feature, next) => setSlots((current) => ({ ...current, [feature]: next })),
    chatLimit,
    setChatLimit,
    chatLimitValid: chatLimitValid(chatLimit),
    practiceAzure,
    setPracticeAzure,
    valid,
    dirty: changed.length > 0 || chatChanged || speechChanged,
    plan,
  };
}
