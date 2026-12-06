import { describe, expect, it } from "vitest";
import {
  taskTypeMove,
  taskTypeVerdict,
  templateMove,
  templateVerdict,
} from "../../../../features/examstudio/lifecycleMoves";
import type { KanbanActor } from "../../../../features/examstudio/kanbanTransitions";

const staff: KanbanActor = { userId: "staff", isAdmin: false, canReview: false, isStaff: true };
const manager: KanbanActor = { userId: "manager", isAdmin: false, canReview: true, isStaff: false };
const admin: KanbanActor = { userId: "admin", isAdmin: true, canReview: true, isStaff: false };

describe("templateMove", () => {
  it("lets a draft go to review and nowhere else", () => {
    expect(templateMove("DRAFT", "PENDING_APPROVAL")).toBe("submit");
    expect(templateMove("DRAFT", "ACTIVE")).toBeNull();
    expect(templateMove("DRAFT", "RETIRED")).toBeNull();
  });

  it("lets a reviewer return a submission or approve it into use", () => {
    expect(templateMove("PENDING_APPROVAL", "DRAFT")).toBe("return");
    expect(templateMove("PENDING_APPROVAL", "ACTIVE")).toBe("approve-activate");
    expect(templateMove("PENDING_APPROVAL", "RETIRED")).toBeNull();
  });

  it("switches an older version back on, but never retires the active one by hand", () => {
    expect(templateMove("RETIRED", "ACTIVE")).toBe("activate");
    expect(templateMove("ACTIVE", "RETIRED")).toBeNull();
    expect(templateMove("ACTIVE", "DRAFT")).toBeNull();
  });

  it("does not move a card onto its own column", () => {
    expect(templateMove("DRAFT", "DRAFT")).toBeNull();
  });
});

describe("templateVerdict", () => {
  it("lets only the author submit their draft", () => {
    expect(templateVerdict("DRAFT", "PENDING_APPROVAL", "staff", staff)).toBe("allowed");
    expect(templateVerdict("DRAFT", "PENDING_APPROVAL", "admin", staff)).toBe("not-owner");
    expect(templateVerdict("DRAFT", "PENDING_APPROVAL", "staff", manager)).toBe("not-owner");
  });

  it("keeps the other steps to a reviewer who did not write the template", () => {
    expect(templateVerdict("PENDING_APPROVAL", "ACTIVE", "admin", staff)).toBe("needs-reviewer");
    expect(templateVerdict("PENDING_APPROVAL", "ACTIVE", "admin", manager)).toBe("allowed");
    expect(templateVerdict("PENDING_APPROVAL", "DRAFT", "manager", manager)).toBe("not-owner");
    expect(templateVerdict("RETIRED", "ACTIVE", "staff", manager)).toBe("allowed");
    expect(templateVerdict("PENDING_APPROVAL", "ACTIVE", "admin", admin)).toBe("allowed");
  });

  it("calls a move that has no step not-a-step whatever the role", () => {
    expect(templateVerdict("DRAFT", "ACTIVE", "admin", admin)).toBe("not-a-step");
  });
});

describe("taskTypeMove", () => {
  it("follows draft, review, in use, retired", () => {
    expect(taskTypeMove("DRAFT", "PENDING_APPROVAL")).toBe("submit");
    expect(taskTypeMove("PENDING_APPROVAL", "ACTIVE")).toBe("approve");
    expect(taskTypeMove("ACTIVE", "RETIRED")).toBe("retire");
  });

  it("has no way back: a submission cannot be returned and a retired type cannot return", () => {
    expect(taskTypeMove("PENDING_APPROVAL", "DRAFT")).toBeNull();
    expect(taskTypeMove("RETIRED", "ACTIVE")).toBeNull();
    expect(taskTypeMove("DRAFT", "ACTIVE")).toBeNull();
  });
});

describe("taskTypeVerdict", () => {
  it("lets only the author submit a draft task type", () => {
    expect(taskTypeVerdict("DRAFT", "PENDING_APPROVAL", "staff", staff)).toBe("allowed");
    expect(taskTypeVerdict("DRAFT", "PENDING_APPROVAL", "someone", staff)).toBe("not-owner");
  });

  it("needs a reviewer who did not write it to approve or retire", () => {
    expect(taskTypeVerdict("PENDING_APPROVAL", "ACTIVE", "staff", staff)).toBe("needs-reviewer");
    expect(taskTypeVerdict("PENDING_APPROVAL", "ACTIVE", "staff", manager)).toBe("allowed");
    expect(taskTypeVerdict("PENDING_APPROVAL", "ACTIVE", "manager", manager)).toBe("not-owner");
    expect(taskTypeVerdict("ACTIVE", "RETIRED", null, manager)).toBe("allowed");
  });
});
