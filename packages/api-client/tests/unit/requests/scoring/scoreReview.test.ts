import { describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../../src/client/client";
import {
  SCORE_REVIEW_ENDPOINTS,
  getHostScoreReview,
  rescoreSession,
} from "../../../../src/requests/scoring/scoreReview";

function fakeClient(): ApiClient & { request: ReturnType<typeof vi.fn> } {
  return {
    request: vi.fn().mockResolvedValue({}),
    upload: vi.fn(),
    download: vi.fn(),
  } as unknown as ApiClient & { request: ReturnType<typeof vi.fn> };
}

describe("Host score review requests", () => {
  it("reads the session-scoped review endpoint", async () => {
    const client = fakeClient();
    const sessionId = "session-id";

    await getHostScoreReview(client, sessionId);

    expect(client.request).toHaveBeenCalledWith(SCORE_REVIEW_ENDPOINTS.review(sessionId));
  });

  it("rescores through the session score command", async () => {
    const client = fakeClient();

    await rescoreSession(client, "session-id");

    expect(client.request).toHaveBeenCalledWith("/api/v1/sessions/session-id/score", {
      method: "POST",
    });
  });
});
