import { describe, expect, it } from "vitest";
import {
  buildExaminerAttemptHref,
  buildExaminerSessionHref,
  examinerAttemptBackHref,
  examinerQueueBackHref,
  type ExaminerListState,
} from "@/features/examiner/constants";
import { toQueueBoundary } from "@/features/examiner/utils/listParams";
import { getSessionWorkStatus } from "@/features/examiner/utils/sessionWorkStatus";

const state: ExaminerListState = {
  status: "PENDING",
  page: 1,
  search: "",
  sort: "ASSIGNED_DESC",
  fromDate: "2026-10-01",
  toDate: "",
};

function paramsOf(href: string): URLSearchParams {
  return new URLSearchParams(href.slice(href.indexOf("?") + 1));
}

describe("examiner session navigation", () => {
  const queueQuery = "status=IN_PROGRESS&page=2&search=mock";
  const sessionHref = buildExaminerSessionHref("s1", queueQuery, state);

  it("opens a session with its own filters and the queue it came from", () => {
    expect(sessionHref.startsWith("/examiner/work/s1?")).toBe(true);
    const params = paramsOf(sessionHref);
    expect(params.get("status")).toBe("PENDING");
    expect(params.get("page")).toBe("1");
    expect(params.get("sort")).toBe("ASSIGNED_DESC");
    expect(params.get("fromDate")).toBe("2026-10-01");
    expect(params.get("fromStatus")).toBe("IN_PROGRESS");
    expect(params.get("from")).toBe(queueQuery);
  });

  it("returns from a session to the same queue", () => {
    expect(examinerQueueBackHref(paramsOf(sessionHref).get("from"))).toBe(`/examiner/work?${queueQuery}`);
    expect(examinerQueueBackHref(null)).toBe("/examiner/work?status=ALL");
  });

  it("returns from an attempt to the session list it was opened from", () => {
    const attemptHref = buildExaminerAttemptHref("s1", "a1", sessionHref);
    expect(attemptHref.startsWith("/examiner/work/s1/a1?")).toBe(true);
    expect(paramsOf(attemptHref).get("fromStatus")).toBe("PENDING");
    expect(examinerAttemptBackHref("s1", paramsOf(attemptHref).get("list"))).toBe(sessionHref);
  });

  it("returns to the whole session list from an attempt opened outside one", () => {
    const href = examinerAttemptBackHref("s1", null);
    expect(href.startsWith("/examiner/work/s1?")).toBe(true);
    expect(paramsOf(href).get("status")).toBe("ALL");
    expect(examinerQueueBackHref(paramsOf(href).get("from"))).toBe("/examiner/work?status=ALL");
  });
});

describe("session work status", () => {
  it.each([
    [2, 2, 0, "PENDING"],
    [2, 0, 2, "COMPLETED"],
    [2, 1, 1, "IN_PROGRESS"],
    [2, 0, 0, "IN_PROGRESS"],
  ])("%i attempts, %i pending, %i completed is %s", (attemptCount, pendingAttemptCount, completedAttemptCount, status) => {
    expect(getSessionWorkStatus({ attemptCount, pendingAttemptCount, completedAttemptCount })).toBe(status);
  });
});

describe("queue date boundaries", () => {
  it("ends a range at the start of the following day", () => {
    expect(toQueueBoundary("2026-10-31", true)).toBe(new Date(2026, 10, 1).toISOString());
    expect(toQueueBoundary("2026-02-30", false)).toBeUndefined();
  });
});
