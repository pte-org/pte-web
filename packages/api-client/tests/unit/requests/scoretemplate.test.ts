import { describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../src/client/client";
import * as templates from "../../../src/requests/scoretemplate";

const request = vi.fn().mockResolvedValue({});
const client = { request } as unknown as ApiClient;

const BASE = "/api/v1/exam-definitions";
const PAYLOAD = {} as never;

async function sent(call: () => Promise<unknown>): Promise<unknown[]> {
  request.mockClear();
  await call();
  return request.mock.calls[0];
}

describe("score template requests", () => {
  it("reads templates", async () => {
    expect(await sent(() => templates.listScoreTemplates(client))).toEqual([BASE]);
    expect(await sent(() => templates.getActiveScoreTemplate(client))).toEqual([`${BASE}/active`]);
    expect(await sent(() => templates.getScoreTemplate(client, "t1"))).toEqual([`${BASE}/t1`]);
    expect(await sent(() => templates.getScoreTemplateFeasibility(client, "t1"))).toEqual([
      `${BASE}/t1/feasibility`,
    ]);
  });

  it("writes templates", async () => {
    expect(await sent(() => templates.createScoreTemplate(client, PAYLOAD))).toEqual([
      BASE,
      { method: "POST", body: PAYLOAD },
    ]);
    expect(await sent(() => templates.cloneScoreTemplate(client, "t1"))).toEqual([
      `${BASE}/t1/clone`,
      { method: "POST" },
    ]);
    expect(await sent(() => templates.deleteScoreTemplate(client, "t1"))).toEqual([
      `${BASE}/t1`,
      { method: "DELETE" },
    ]);
    expect(await sent(() => templates.replaceScoreTemplateItems(client, "t1", PAYLOAD))).toEqual([
      `${BASE}/t1/items`,
      { method: "PUT", body: PAYLOAD },
    ]);
    expect(await sent(() => templates.updateScoreTemplateTimeFrame(client, "t1", PAYLOAD))).toEqual([
      `${BASE}/t1/time-frame`,
      { method: "PUT", body: PAYLOAD },
    ]);
    expect(await sent(() => templates.updateScoreTemplateCefrTargets(client, "t1", []))).toEqual([
      `${BASE}/t1/cefr-targets`,
      { method: "PUT", body: { targets: [] } },
    ]);
  });

  it.each([
    [templates.activateScoreTemplate, "ACTIVATE"],
    [templates.submitScoreTemplateApproval, "SUBMIT_APPROVAL"],
    [templates.approveScoreTemplate, "APPROVE"],
  ])("changes the template status (%#)", async (change, action) => {
    expect(await sent(() => change(client, "t1"))).toEqual([
      `${BASE}/t1/status`,
      { method: "PATCH", body: { action } },
    ]);
  });

  it("sends the rejection details with the action", async () => {
    expect(
      await sent(() => templates.rejectScoreTemplate(client, "t1", { reason: "x" } as never)),
    ).toEqual([`${BASE}/t1/status`, { method: "PATCH", body: { action: "REJECT", reason: "x" } }]);
  });
});
