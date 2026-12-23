import { describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../../src/client/client";
import * as classes from "../../../../src/requests/admin/classes";

const request = vi.fn().mockResolvedValue({});
const client = { request } as unknown as ApiClient;

const BASE = "/api/v1/organizations/org/programs/prog/classes";
const PAYLOAD = {} as never;

async function sent(call: () => Promise<unknown>): Promise<unknown[]> {
  request.mockClear();
  await call();
  return request.mock.calls[0];
}

describe("class requests", () => {
  it("lists, creates and updates classes", async () => {
    expect(await sent(() => classes.listClasses(client, "org", "prog"))).toEqual([BASE]);
    expect(await sent(() => classes.createClass(client, "org", "prog", PAYLOAD))).toEqual([
      BASE,
      { method: "POST", body: PAYLOAD },
    ]);
    expect(await sent(() => classes.updateClass(client, "org", "prog", "c1", PAYLOAD))).toEqual([
      `${BASE}/c1`,
      { method: "PUT", body: PAYLOAD },
    ]);
  });

  it.each([
    [classes.activateClass, "ACTIVATE"],
    [classes.deactivateClass, "DEACTIVATE"],
    [classes.suspendClass, "SUSPEND"],
    [classes.archiveClass, "ARCHIVE"],
  ])("changes the class status (%#)", async (change, action) => {
    expect(await sent(() => change(client, "org", "prog", "c1"))).toEqual([
      `${BASE}/c1/status`,
      { method: "PATCH", body: { action } },
    ]);
  });

  it("manages the students of a class", async () => {
    const post = { method: "POST", body: PAYLOAD };
    expect(await sent(() => classes.assignStudent(client, "org", "prog", "c1", PAYLOAD))).toEqual([
      `${BASE}/c1/students`,
      post,
    ]);
    expect(
      await sent(() => classes.bulkAssignStudents(client, "org", "prog", "c1", PAYLOAD)),
    ).toEqual([`${BASE}/c1/students/bulk`, post]);
    expect(await sent(() => classes.unassignStudent(client, "org", "prog", "c1", "m1"))).toEqual([
      `${BASE}/c1/students/m1`,
      { method: "DELETE" },
    ]);
    expect(
      await sent(() => classes.transferStudent(client, "org", "prog", "c1", "m1", PAYLOAD)),
    ).toEqual([`${BASE}/c1/students/m1/transfer`, post]);
  });

  it("merges and splits classes", async () => {
    const post = { method: "POST", body: PAYLOAD };
    expect(await sent(() => classes.mergeClasses(client, "org", "prog", "c1", PAYLOAD))).toEqual([
      `${BASE}/c1/merge`,
      post,
    ]);
    expect(await sent(() => classes.splitClass(client, "org", "prog", "c1", PAYLOAD))).toEqual([
      `${BASE}/c1/split`,
      post,
    ]);
  });
});
