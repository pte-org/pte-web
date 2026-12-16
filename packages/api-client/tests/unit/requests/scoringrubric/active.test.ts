import { describe, expect, it, vi } from "vitest";
import { createApiClient } from "../../../../src/client/client";
import { getActiveItemRules, scoreActiveItems } from "../../../../src/requests/scoringrubric";

describe("the public item score calls", () => {
  it("carry no token and send the samples as a batch", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ success: true, data: [] }), { status: 200 }));
    const client = createApiClient({ baseUrl: "https://api.example.test", getToken: () => "stale", fetchFn });
    const sample = { taskType: "READ_ALOUD", traitScores: { CONTENT: 4 }, wordCount: 10 };

    await getActiveItemRules(client);
    await scoreActiveItems(client, [sample]);

    const calls = fetchFn.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url]) => url)).toEqual([
      "https://api.example.test/api/v1/scoring-rubrics/active/item-rules",
      "https://api.example.test/api/v1/scoring-rubrics/active/item-scores",
    ]);
    expect(JSON.parse(String(calls[1][1].body))).toEqual({ items: [sample] });
    for (const [, init] of calls) expect(new Headers(init.headers).has("Authorization")).toBe(false);
  });
});
