"use client";

import { useState } from "react";
import type { AiStatusLimits } from "@pte/api-client";
import { GENERATION_LIMITS, LIMIT_CEILINGS, type GenerationLimit, type LimitCeiling } from "../constants";

type LimitField = GenerationLimit["field"];
type Drafts = Partial<Record<LimitField, string>>;

export interface LimitsEditing {
  editing: boolean;
  drafts: Drafts;
  /** The fields whose draft differs from the saved value, with the value to save. */
  changes: { limit: GenerationLimit; value: number }[];
  invalid: (limit: GenerationLimit) => boolean;
  /** The limit is above its ceiling (per admin vs platform per day, per batch vs platform lanes); the field shows why. */
  aboveCeiling: (limit: GenerationLimit) => LimitCeiling | undefined;
  anyInvalid: boolean;
  start: () => void;
  stop: () => void;
  setDraft: (field: LimitField, value: string) => void;
}

const isInvalid = (limit: GenerationLimit, raw: string): boolean => {
  const value = Number(raw);
  return raw.trim() === "" || !Number.isInteger(value) || value < limit.min || value > limit.max;
};

/**
 * The server's rule for one pair: the limit may not exceed its ceiling (0 is no limit on either side). Like the
 * server, it applies once either side is being changed, so an older stored pair does not block saving other limits.
 */
export const aboveCeiling = (
  pair: LimitCeiling,
  value: (field: LimitField) => number,
  changed: (field: LimitField) => boolean,
): boolean => {
  const limit = value(pair.field);
  const ceiling = value(pair.ceiling);
  return (changed(pair.field) || changed(pair.ceiling)) && limit > 0 && ceiling > 0 && limit > ceiling;
};

/** Edit state of the limits panel: one draft per limit, started from the saved values. */
export function useLimitsEditing(limits: AiStatusLimits): LimitsEditing {
  const [editing, setEditing] = useState(false);
  const [drafts, setDrafts] = useState<Drafts>({});
  const draftOf = (limit: GenerationLimit): string => drafts[limit.field] ?? String(limits[limit.field]);

  const changes = GENERATION_LIMITS
    .filter((limit) => !isInvalid(limit, draftOf(limit)) && Number(draftOf(limit)) !== limits[limit.field])
    .map((limit) => ({ limit, value: Number(draftOf(limit)) }));
  const conflicts = LIMIT_CEILINGS.filter((pair) => aboveCeiling(
    pair,
    (field) => Number(drafts[field] ?? limits[field]),
    (field) => changes.some((change) => change.limit.field === field),
  ));

  return {
    editing,
    drafts,
    changes,
    invalid: (limit) => isInvalid(limit, draftOf(limit)),
    aboveCeiling: (limit) => conflicts.find((pair) => pair.field === limit.field),
    anyInvalid: conflicts.length > 0 || GENERATION_LIMITS.some((limit) => isInvalid(limit, draftOf(limit))),
    start: () => { setDrafts({}); setEditing(true); },
    stop: () => { setDrafts({}); setEditing(false); },
    setDraft: (field, value) => setDrafts((current) => ({ ...current, [field]: value })),
  };
}
