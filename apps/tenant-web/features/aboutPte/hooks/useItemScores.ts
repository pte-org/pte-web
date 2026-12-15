"use client";

import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getActiveItemRules, scoreActiveItems, type PublishedItemSample } from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import type { ItemRules } from "../utils/labRules";

/** An activation shows up on this public page within this time. */
const FRESH_FOR_MS = 5 * 60 * 1000;
const KEY = "about-pte-items";

export interface ActiveItemRules {
  /** Undefined until the server has answered. */
  rules: ItemRules | undefined;
  failed: boolean;
}

/** How the rubric version in force scores each trait-scored task type. */
export function useItemRules(): ActiveItemRules {
  const query = useQuery({ queryKey: [KEY, "rules"], queryFn: () => getActiveItemRules(apiClient), staleTime: FRESH_FOR_MS });
  const rules = useMemo(
    () => query.data && Object.fromEntries(query.data.map((rule) => [rule.taskType, rule])),
    [query.data],
  );
  return { rules, failed: query.isError };
}

export const itemScoresQuery = (samples: readonly PublishedItemSample[]): {
  queryKey: string[];
  queryFn: () => Promise<Record<string, number>>;
  staleTime: number;
} => ({
  queryKey: [KEY, "scores", JSON.stringify(samples)],
  queryFn: async () => {
    const scores = await scoreActiveItems(apiClient, [...samples]);
    return Object.fromEntries(scores.map((score) => [score.taskType, score.itemScore]));
  },
  staleTime: FRESH_FOR_MS,
});

export interface ItemScoresAnswer {
  scores: Record<string, number> | undefined;
  /** The scores shown belong to the samples sent before these. */
  stale: boolean;
  failed: boolean;
}

export function useItemScores(samples: readonly PublishedItemSample[]): ItemScoresAnswer {
  const query = useQuery({ ...itemScoresQuery(samples), enabled: samples.length > 0, placeholderData: keepPreviousData });
  return { scores: query.data, stale: query.isPlaceholderData, failed: query.isError };
}
