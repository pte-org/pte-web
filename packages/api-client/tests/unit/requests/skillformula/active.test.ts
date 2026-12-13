import { describe, expect, it, vi } from "vitest";
import { createApiClient } from "../../../../src/client/client";
import { evaluateActiveSkillFormula, getActiveSkillFormula } from "../../../../src/requests/skillformula";

describe("the public formula calls", () => {
  it("carry no token, so a stale session does not break the public page", async () => {
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ success: true, data: {} }), { status: 200 }));
    const client = createApiClient({ baseUrl: "https://api.example.test", getToken: () => "stale", fetchFn });

    await getActiveSkillFormula(client);
    await evaluateActiveSkillFormula(client, { skills: [] });

    const calls = fetchFn.mock.calls as unknown as [string, RequestInit][];
    expect(calls.map(([url]) => url)).toEqual([
      "https://api.example.test/api/v1/skill-score-formulas/active",
      "https://api.example.test/api/v1/skill-score-formulas/active/evaluate",
    ]);
    for (const [, init] of calls) expect(new Headers(init.headers).has("Authorization")).toBe(false);
  });
});
