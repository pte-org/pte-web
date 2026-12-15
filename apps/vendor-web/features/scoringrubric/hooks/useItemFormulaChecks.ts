"use client";

import { useMemo } from "react";
import type { ItemFormulaCheckRequest, ItemFormulaCheckResponse } from "@pte/api-client";
import { useDebouncedValue } from "../../formulaBuilder/hooks/useDebouncedValue";
import { useItemFormulaCheckQueries } from "../versionApi";

const CHECK_DELAY_MS = 300;

export interface ItemCheck {
  checking: boolean;
  failed: boolean;
  /** The server's answer for exactly what is on screen; undefined while it is checking. */
  result: ItemFormulaCheckResponse | undefined;
}

/** Asks the server about each formula once it stops changing; one answer per task type. */
export function useItemFormulaChecks(requests: readonly ItemFormulaCheckRequest[]): Record<string, ItemCheck> {
  const current = JSON.stringify(requests);
  const settled = useDebouncedValue(current, CHECK_DELAY_MS);
  const asked = useMemo(() => JSON.parse(settled) as ItemFormulaCheckRequest[], [settled]);
  const answers = useItemFormulaCheckQueries(asked);

  return Object.fromEntries(requests.map((request) => {
    const index = asked.findIndex((entry) => entry.taskType === request.taskType);
    // A change to one task type does not put the answers about the others out of date.
    const fresh = index >= 0 && JSON.stringify(asked[index]) === JSON.stringify(request);
    const answer = fresh ? answers[index] : undefined;
    const checking = !answer || answer.isPending;
    return [request.taskType, {
      checking,
      failed: !checking && answer.isError,
      result: checking ? undefined : answer.data,
    }];
  }));
}
