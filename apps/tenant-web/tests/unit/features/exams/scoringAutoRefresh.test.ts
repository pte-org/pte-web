import { beforeEach, describe, expect, it, vi } from "vitest";
import type { AttemptReviewItemResponse } from "@pte/api-client";

type QueryOptions = {
  refetchInterval: (query: { state: { data?: AttemptReviewItemResponse[] } }) => number | false;
};

const hoisted = vi.hoisted(() => ({
  queryOptions: undefined as unknown,
  invalidateQueries: vi.fn(),
  ref: undefined as { current: unknown } | undefined,
}));

vi.mock("@/lib/apiClient", () => ({ apiClient: {} }));
vi.mock("@pte/api-client", () => ({ listAttemptReviews: vi.fn() }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: hoisted.invalidateQueries }),
  useQuery: (options: unknown) => {
    hoisted.queryOptions = options;
    return {};
  },
}));
// One mounted component: the ref survives between calls and the effect runs on each of them.
vi.mock("react", () => ({
  useRef: (initial: unknown) => (hoisted.ref ??= { current: initial }),
  useEffect: (effect: () => void) => effect(),
}));
vi.mock("../../../../features/exams/constants", () => ({
  ANSWERS_QUERY_KEY: ["answers"],
  HOST_SCORE_REVIEW_QUERY_KEY: ["hostScoreReview"],
  REPORT_PUBLICATION_READINESS_QUERY_KEY: ["reportPublicationReadiness"],
}));

import { useAttemptReviews } from "../../../../features/exams/api/attemptReviews";
import { useRefreshOnScoringProgress } from "../../../../features/exams/hooks/useRefreshOnScoringProgress";
import { AI_SCORING_POLL_MS } from "../../../../features/exams/constants/attemptReviews";

const attempt = (overrides: Partial<AttemptReviewItemResponse>): AttemptReviewItemResponse =>
  ({
    attemptPublicId: "att-1",
    scoredCount: 0,
    failedCount: 0,
    aiScoringCount: 0,
    pendingCount: 0,
    ...overrides,
  }) as AttemptReviewItemResponse;

const invalidatedKeys = (): string[] =>
  hoisted.invalidateQueries.mock.calls.map(([filter]) => filter.queryKey.join("/"));

beforeEach(() => {
  vi.clearAllMocks();
  hoisted.ref = undefined;
});

describe("polling the submissions", () => {
  const intervalFor = (data?: AttemptReviewItemResponse[]): number | false =>
    (hoisted.queryOptions as QueryOptions).refetchInterval({ state: { data } });

  beforeEach(() => {
    useAttemptReviews("ses-1");
  });

  it("polls while AI is marking an answer", () => {
    expect(intervalFor([attempt({}), attempt({ aiScoringCount: 2 })])).toBe(AI_SCORING_POLL_MS);
  });

  it("stops when nothing is queued for AI, even with answers still waiting", () => {
    expect(intervalFor([attempt({ pendingCount: 3, failedCount: 1 })])).toBe(false);
    expect(intervalFor(undefined)).toBe(false);
  });
});

describe("useRefreshOnScoringProgress", () => {
  it("does nothing on the first load or while the counts stay the same", () => {
    useRefreshOnScoringProgress("ses-1", undefined);
    useRefreshOnScoringProgress("ses-1", [attempt({ aiScoringCount: 2 })]);
    useRefreshOnScoringProgress("ses-1", [attempt({ aiScoringCount: 2 })]);

    expect(hoisted.invalidateQueries).not.toHaveBeenCalled();
  });

  it("re-reads the scores when one answer finishes, leaving the publication check for later", () => {
    useRefreshOnScoringProgress("ses-1", [attempt({ aiScoringCount: 2 })]);
    useRefreshOnScoringProgress("ses-1", [attempt({ aiScoringCount: 1, scoredCount: 1 })]);

    expect(invalidatedKeys()).toEqual(["answers/ses-1", "hostScoreReview/ses-1", "attemptReport"]);
  });

  it("also re-runs the publication check once AI is done", () => {
    useRefreshOnScoringProgress("ses-1", [attempt({ aiScoringCount: 1 })]);
    useRefreshOnScoringProgress("ses-1", [attempt({ failedCount: 1 })]);

    expect(invalidatedKeys()).toContain("reportPublicationReadiness/ses-1");
  });
});
