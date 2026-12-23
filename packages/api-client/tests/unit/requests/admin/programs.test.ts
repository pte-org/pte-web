import { describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../../src/client/client";
import * as programs from "../../../../src/requests/admin/programs";

const request = vi.fn().mockResolvedValue({});
const client = { request } as unknown as ApiClient;

const BASE = "/api/v1/organizations/org/programs";
const PAYLOAD = {} as never;

async function sent(call: () => Promise<unknown>): Promise<unknown[]> {
  request.mockClear();
  await call();
  return request.mock.calls[0];
}

describe("program requests", () => {
  it("reads and writes programs", async () => {
    expect(await sent(() => programs.listPrograms(client, "org"))).toEqual([BASE]);
    expect(await sent(() => programs.getProgram(client, "org", "p1"))).toEqual([`${BASE}/p1`]);
    expect(await sent(() => programs.getProgramDashboard(client, "org", "p1"))).toEqual([
      `${BASE}/p1/dashboard`,
    ]);
    expect(await sent(() => programs.createProgram(client, "org", PAYLOAD))).toEqual([
      BASE,
      { method: "POST", body: PAYLOAD },
    ]);
    expect(await sent(() => programs.updateProgram(client, "org", "p1", PAYLOAD))).toEqual([
      `${BASE}/p1`,
      { method: "PUT", body: PAYLOAD },
    ]);
  });

  it.each([
    [programs.activateProgram, "ACTIVATE"],
    [programs.deactivateProgram, "DEACTIVATE"],
    [programs.suspendProgram, "SUSPEND"],
    [programs.archiveProgram, "ARCHIVE"],
  ])("changes the program status (%#)", async (change, action) => {
    expect(await sent(() => change(client, "org", "p1"))).toEqual([
      `${BASE}/p1/status`,
      { method: "PATCH", body: { action } },
    ]);
  });
});
