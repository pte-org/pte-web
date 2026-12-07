import { describe, expect, it } from "vitest";
import type { BusyMember } from "@pte/api-client";
import { busyById, describeBusy, toInstant } from "../../../../features/exams/utils/busyMembers";

const busy = (memberPublicId: string, sessionName: string): BusyMember => ({
  memberPublicId,
  sessionPublicId: `${sessionName}-id`,
  sessionName,
  opensAt: "2027-01-10T02:00:00Z",
  closesAt: "2027-01-10T04:00:00Z",
});

describe("busy members", () => {
  it("keeps the first clashing exam of each person", () => {
    const byId = busyById([busy("s1", "Exam A"), busy("s1", "Exam B"), busy("s2", "Exam C")]);

    expect(byId.get("s1")?.sessionName).toBe("Exam A");
    expect(byId.get("s2")?.sessionName).toBe("Exam C");
    expect(busyById(undefined).size).toBe(0);
  });

  it("names the clashing exam with its time", () => {
    const text = describeBusy(busy("s1", "Exam A"), "en-GB");

    expect(text).toMatch(/^Exam A \(\d{2}:\d{2}–\d{2}:\d{2} \d{2}\/\d{2}\)$/);
  });

  it("reads form and API date-times as instants, and nothing for an empty or bad value", () => {
    expect(toInstant("2027-01-10T02:00:00Z")).toBe("2027-01-10T02:00:00.000Z");
    expect(toInstant("")).toBeNull();
    expect(toInstant("not a date")).toBeNull();
  });
});
