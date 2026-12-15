"use client";

import { useMemo } from "react";
import type { FormulaPreviewRequest, FormulaPreviewResponse } from "@pte/api-client";
import { useFormulaPreview } from "../api";
import { blockAtPath } from "../../formulaBuilder/blockTree";
import { PREVIEW_DELAY_MS } from "../constants";
import type { EditorBlock } from "../../formulaBuilder/types";
import { useDebouncedValue } from "../../formulaBuilder/hooks/useDebouncedValue";

export interface FormulaCheck {
  checking: boolean;
  failed: boolean;
  /** The server's answer for exactly what is on screen; undefined while it is checking. */
  result: FormulaPreviewResponse | undefined;
  invalid: ReadonlySet<string>;
}

const NONE: ReadonlySet<string> = new Set();

/** Asks the server about the formula once it stops changing, and marks the blocks it rejects. */
export function useFormulaCheck(request: FormulaPreviewRequest, blocks: readonly EditorBlock[]): FormulaCheck {
  const current = JSON.stringify(request);
  const settled = useDebouncedValue(current, PREVIEW_DELAY_MS);
  const preview = useFormulaPreview(useMemo(() => JSON.parse(settled) as FormulaPreviewRequest, [settled]));
  const checking = settled !== current || preview.isFetching || preview.isPlaceholderData;
  const result = checking ? undefined : preview.data;
  const invalid = result?.errors.length
    ? new Set(result.errors.flatMap((error) => blockAtPath(blocks, error.blockPath)?.id ?? []))
    : NONE;
  return { checking, failed: !checking && preview.isError, result, invalid };
}
