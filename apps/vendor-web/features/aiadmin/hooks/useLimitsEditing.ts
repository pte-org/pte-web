"use client";

import { useState } from "react";
import type { AiStatusLimits } from "@pte/api-client";
import { GENERATION_LIMITS, type GenerationLimit } from "../constants";

type LimitField = GenerationLimit["field"];
type Drafts = Partial<Record<LimitField, string>>;

export interface LimitsEditing {
  editing: boolean;
  drafts: Drafts;
  /** The fields whose draft differs from the saved value, with the value to save. */
  changes: { limit: GenerationLimit; value: number }[];
  invalid: (limit: GenerationLimit) => boolean;
  /** The per-admin daily limit is above the platform's, so it could never be reached; the field shows why. */
  aboveGlobal: (limit: GenerationLimit) => boolean;
  anyInvalid: boolean;
  start: () => void;
  stop: () => void;
  setDraft: (field: LimitField, value: string) => void;
}

const isInvalid = (limit: GenerationLimit, raw: string): boolean => {
  const value = Number(raw);
  return raw.trim() === "" || !Number.isInteger(value) || value < limit.min || value > limit.max;
};

const USER_DAY: LimitField = "maxItemsPerUserPerDay";
const GLOBAL_DAY: LimitField = "maxItemsPerDayGlobal";

/**
 * The server's rule: the per-admin daily limit may not exceed the platform's (0 is no limit on either side). Like the
 * server, it applies once either limit is being changed, so an older stored pair does not block saving other limits.
 */
export const userAboveGlobal = (value: (field: LimitField) => number, changed: (field: LimitField) => boolean): boolean => {
  const perUser = value(USER_DAY);
  const global = value(GLOBAL_DAY);
  return (changed(USER_DAY) || changed(GLOBAL_DAY)) && perUser > 0 && global > 0 && perUser > global;
};

/** Edit state of the limits panel: one draft per limit, started from the saved values. */
export function useLimitsEditing(limits: AiStatusLimits): LimitsEditing {
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Drafts>({});
  const draftOf = (limit: GenerationLimit): string => drafts[limit.field] ?? String(limits[limit.field]);

  const changes = GENERATION_LIMITS
    .filter((limit) => !isInvalid(limit, draftOf(limit)) && Number(draftOf(limit)) !== limits[limit.field])
    .map((limit) => ({ limit, value: Number(draftOf(limit)) }));
  const conflict = userAboveGlobal(
    (field) => Number(drafts[field] ?? limits[field]),
    (field) => changes.some((change) => change.limit.field === field),
  );

  return {
    editing,
    drafts,
    changes,
    invalid: (limit) => isInvalid(limit, draftOf(limit)),
    aboveGlobal: (limit) => conflict && limit.field === USER_DAY,
    anyInvalid: conflict || GENERATION_LIMITS.some((limit) => isInvalid(limit, draftOf(limit))),
    start: () => { setDrafts({}); setEditing(true); },
    stop: () => { setDrafts({}); setEditing(false); },
    setDraft: (field, value) => setDrafts((current) => ({ ...current, [field]: value })),
  };
}
