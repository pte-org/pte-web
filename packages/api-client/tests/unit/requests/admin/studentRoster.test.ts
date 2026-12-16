import { describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../../src/client/client";
import { listStudentRoster, STUDENT_ROSTER_ENDPOINTS } from "../../../../src/requests/admin/studentRoster";

function fakeClient(): ApiClient & { request: ReturnType<typeof vi.fn> } {
  return {
    request: vi.fn().mockResolvedValue({}),
    upload: vi.fn(),
    uploadDownload: vi.fn(),
    download: vi.fn(),
  } as unknown as ApiClient & { request: ReturnType<typeof vi.fn> };
}

describe("student roster request contract", () => {
  it("sends search and server-side filters to the roster endpoint", async () => {
    const client = fakeClient();

    await listStudentRoster(client, {
      page: 1,
      size: 25,
      search: "  Nguyen  ",
      programPublicId: "program-1",
      status: "SUSPENDED",
    });

    expect(client.request).toHaveBeenCalledWith(
      `${STUDENT_ROSTER_ENDPOINTS.roster}?page=1&size=25&search=Nguyen&programPublicId=program-1&status=SUSPENDED`,
    );
  });

  it("sends the photo status filter so a paged list can show only students without a photo", async () => {
    const client = fakeClient();

    await listStudentRoster(client, { page: 0, size: 20, photoStatus: "MISSING" });

    expect(client.request).toHaveBeenCalledWith(
      `${STUDENT_ROSTER_ENDPOINTS.roster}?page=0&size=20&photoStatus=MISSING`,
    );
  });
});
