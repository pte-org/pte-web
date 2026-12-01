import { describe, expect, it } from "vitest";
import { jobChipStatus } from "../../../../features/batchgeneration/utils/jobChip";

describe("jobChipStatus", () => {
  it("keeps a job whose replay was started running until it is done, however early the server finished it", () => {
    expect(jobChipStatus("COMPLETED", true)).toBe("RUNNING");
    expect(jobChipStatus("FAILED", true)).toBe("RUNNING");
    expect(jobChipStatus("CANCELLED", true)).toBe("RUNNING");
  });

  it("shows what the server says once the replay is done", () => {
    expect(jobChipStatus("COMPLETED", false)).toBe("COMPLETED");
  });

  it("shows what the server says for a job not replaying or not finished", () => {
    expect(jobChipStatus("COMPLETED", false)).toBe("COMPLETED");
    expect(jobChipStatus("QUEUED", true)).toBe("QUEUED");
  });

  it("does not call a job running that the server has not finished or even started", () => {
    expect(jobChipStatus("PENDING", true)).toBe("PENDING");
    expect(jobChipStatus("QUEUED", true)).toBe("QUEUED");
    expect(jobChipStatus("RUNNING", true)).toBe("RUNNING");
  });
});
