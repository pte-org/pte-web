"use client";

import { useState } from "react";
import type { RubricParametersDocument, TaskTypeRubricResponse } from "@pte/api-client";
import { EMPTY_TRY, itemFormulaRequests, type TryInput } from "../itemFormula";
import { useItemFormulaChecks, type ItemCheck } from "./useItemFormulaChecks";

export interface ItemFormulaState {
  /** The check of the task type on screen, if its formula tab is open. */
  check: ItemCheck | undefined;
  input: TryInput;
  setInput: (input: TryInput) => void;
  /** Task types whose own formula is not known to be usable yet; while any is left the version cannot be saved. */
  unchecked: string[];
}

export function useItemFormulaState(
  parameters: RubricParametersDocument,
  rubrics: readonly TaskTypeRubricResponse[],
  { editable, selected, open }: { editable: boolean; selected: string; open: boolean },
): ItemFormulaState {
  const [inputs, setInputs] = useState<Record<string, TryInput>>({});
  const shown = open ? selected : null;
  const checks = useItemFormulaChecks(itemFormulaRequests(parameters, rubrics, { gating: editable, shown, inputs }));
  const own = editable
    ? rubrics.filter((task) => task.traits.length > 0 && parameters.taskTypes[task.taskType]?.itemFormula)
    : [];

  return {
    check: shown ? checks[shown] : undefined,
    input: inputs[selected] ?? EMPTY_TRY,
    setInput: (input) => setInputs((before) => ({ ...before, [selected]: input })),
    unchecked: own.filter((task) => checks[task.taskType]?.result?.valid !== true).map((task) => task.taskType),
  };
}
