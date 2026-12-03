"use client";

import { useCallback, useEffect, useMemo } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDebouncedSearch } from "../../search/useDebouncedSearch";
import { parseExaminerQueueStatus, type ExaminerListState } from "../constants";
import { parseDateQuery, toQueueBoundary } from "../utils/listParams";

const PAGE_SIZE = 20;

export type UpdateExaminerList = (patch: Partial<ExaminerListState>) => void;

/**
 * The filter state of an Examiner list, read from and written to the URL. Any change goes back to the first page unless
 * it names one. `buildHref` must be stable across renders.
 */
export function useExaminerListState(buildHref: (state: ExaminerListState) => string) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const status = parseExaminerQueueStatus(searchParams?.get("status"));
  const rawPage = parseInt(searchParams?.get("page") ?? "0", 10);
  const page = Number.isInteger(rawPage) && rawPage >= 0 ? rawPage : 0;
  const search = searchParams?.get("search") ?? "";
  const sort = searchParams?.get("sort") ?? "ASSIGNED_ASC";
  const fromDate = parseDateQuery(searchParams?.get("fromDate") ?? null);
  const toDate = parseDateQuery(searchParams?.get("toDate") ?? null);
  const debouncedSearch = useDebouncedSearch(search);

  const state = useMemo<ExaminerListState>(
    () => ({ status, page, search, sort, fromDate, toDate }),
    [status, page, search, sort, fromDate, toDate],
  );
  const update = useCallback<UpdateExaminerList>(
    (patch) => router.replace(buildHref({ ...state, page: 0, ...patch })),
    [buildHref, router, state],
  );
  const request = {
    status,
    page,
    size: PAGE_SIZE,
    search: debouncedSearch || undefined,
    sort,
    fromDate: toQueueBoundary(fromDate, false),
    toDate: toQueueBoundary(toDate, true),
  };

  return { state, request, update };
}

/** Steps back to the last page when the filtered list has shrunk under the current one. */
export function useClampedPage(
  data: { totalItems: number; totalPages: number } | undefined,
  page: number,
  update: UpdateExaminerList,
): void {
  useEffect(() => {
    if (data && data.totalItems > 0 && page >= Math.max(data.totalPages, 1)) {
      update({ page: Math.max(0, data.totalPages - 1) });
    }
  }, [data, page, update]);
}
