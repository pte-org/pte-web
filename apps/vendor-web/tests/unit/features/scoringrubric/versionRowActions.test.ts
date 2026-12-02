import { describe, expect, it } from "vitest";
import { versionMenuActions } from "../../../../features/scoringrubric/versionRowActions";

const ADMIN = ["PLATFORM_ADMIN"];
const STAFF = ["ACADEMIC_STAFF"];
const EXAMINER = ["EXAMINER"];

describe("versionMenuActions", () => {
  it("leaves the active version's draft to the list's own button", () => {
    expect(versionMenuActions("ACTIVE", ADMIN)).toEqual([]);
  });

  it("lets a past version seed a new draft, and a rejected one also be edited", () => {
    expect(versionMenuActions("RETIRED", STAFF)).toEqual(["CLONE"]);
    expect(versionMenuActions("REJECTED", STAFF)).toEqual(["EDIT", "CLONE"]);
  });

  it("lets a draft be edited, sent for review or discarded", () => {
    expect(versionMenuActions("DRAFT", STAFF)).toEqual(["EDIT", "SUBMIT", "DISCARD"]);
  });

  it("sends a pending version to review only for those who may approve", () => {
    expect(versionMenuActions("PENDING", ADMIN)).toEqual(["CLONE", "REVIEW"]);
    expect(versionMenuActions("PENDING", STAFF)).toEqual(["CLONE"]);
  });

  it("gives nothing more than reading to someone who may not edit", () => {
    for (const status of ["DRAFT", "PENDING", "ACTIVE", "REJECTED", "RETIRED"]) {
      expect(versionMenuActions(status, EXAMINER)).toEqual([]);
    }
  });
});
