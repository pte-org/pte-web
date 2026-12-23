import { describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../src/client/client";
import * as attendance from "../../../src/requests/attendance";

const request = vi.fn().mockResolvedValue({});
const client = { request } as unknown as ApiClient;

// The space checks that every identifier is encoded into the path.
const BASE = "/api/v1/exam-sessions/s%201/attendance";
const PAYLOAD = {} as never;

async function sent(call: () => Promise<unknown>): Promise<unknown[]> {
  request.mockClear();
  await call();
  return request.mock.calls[0];
}

describe.each([
  {
    role: "proctor",
    roster: attendance.getAttendanceRoster,
    record: attendance.recordAttendance,
    receipt: attendance.getAttendanceReceipt,
    history: attendance.getAttendanceHistory,
    identity: attendance.recordIdentityVerification,
  },
  {
    role: "host",
    roster: attendance.getHostAttendanceRoster,
    record: attendance.recordHostAttendance,
    receipt: attendance.getHostAttendanceReceipt,
    history: attendance.getHostAttendanceHistory,
    identity: attendance.recordHostIdentityVerification,
  },
])("$role attendance requests", ({ roster, record, receipt, history, identity }) => {
  it("sends only the roster filters that were chosen", async () => {
    expect(await sent(() => roster(client, "s 1"))).toEqual([BASE]);
    expect(await sent(() => roster(client, "s 1", { status: "ALL" } as never))).toEqual([BASE]);
    expect(
      await sent(() =>
        roster(client, "s 1", { status: "PRESENT", search: "an", page: 0, size: 10 } as never),
      ),
    ).toEqual([`${BASE}?status=PRESENT&search=an&page=0&size=10`]);
  });

  it("records attendance and identity", async () => {
    const patch = { method: "PATCH", body: PAYLOAD };
    expect(await sent(() => record(client, "s 1", "u/1", PAYLOAD))).toEqual([
      `${BASE}/students/u%2F1`,
      patch,
    ]);
    expect(await sent(() => identity(client, "s 1", "u/1", PAYLOAD))).toEqual([
      `${BASE}/students/u%2F1/identity`,
      patch,
    ]);
  });

  it("reads a receipt and the history", async () => {
    expect(await sent(() => receipt(client, "s 1", "r1"))).toEqual([`${BASE}/receipts/r1`]);
    expect(await sent(() => history(client, "s 1", "u1"))).toEqual([
      `${BASE}/students/u1/history?page=0&size=20`,
    ]);
    expect(await sent(() => history(client, "s 1", "u1", 2, 5))).toEqual([
      `${BASE}/students/u1/history?page=2&size=5`,
    ]);
  });
});
