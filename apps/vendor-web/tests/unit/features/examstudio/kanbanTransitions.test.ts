import { describe, expect, it } from "vitest";
import {
  actionFor,
  columnOf,
  moveVerdict,
  needsReviewerRole,
  type KanbanActor,
} from "../../../../features/examstudio/kanbanTransitions";
import type { Question, QuestionStatus } from "../../../../features/questionbank/types";

const question = (status: QuestionStatus, overrides: Partial<Question> = {}): Question => ({
  id: status,
  skill: "speaking",
  taskType: "READ_ALOUD",
  content: "Urban gardens",
  status,
  pool: "exam",
  ...overrides,
});

describe("kanban lifecycle", () => {
  it("puts each status in its column", () => {
    expect(columnOf(question("draft"))).toBe("draft");
    expect(columnOf(question("pending_approval"))).toBe("pending");
    expect(columnOf(question("published"))).toBe("approved");
    expect(columnOf(question("archived"))).toBe("archived");
  });

  it("allows only the next step of the lifecycle", () => {
    expect(actionFor(question("draft"), "pending")).toBe("submit");
    expect(actionFor(question("pending_approval"), "approved")).toBe("approve");
    expect(actionFor(question("published"), "archived")).toBe("archive");
  });

  it("refuses skipping, going back and staying put", () => {
    expect(actionFor(question("draft"), "approved")).toBeNull();
    expect(actionFor(question("pending_approval"), "draft")).toBeNull();
    expect(actionFor(question("published"), "published" as never)).toBeNull();
    expect(actionFor(question("archived"), "approved")).toBeNull();
  });

  it("refuses to archive a question the server says cannot be archived", () => {
    expect(actionFor(question("published", { canArchive: false }), "archived")).toBeNull();
    expect(actionFor(question("published", { canArchive: true }), "archived")).toBe("archive");
  });

  it("asks for the reviewer role only to approve", () => {
    expect(needsReviewerRole("approve")).toBe(true);
    expect(needsReviewerRole("submit")).toBe(false);
  });
});

const staff: KanbanActor = { userId: "staff", isAdmin: false, canReview: false, isStaff: true };
const manager: KanbanActor = { userId: "manager", isAdmin: false, canReview: true, isStaff: false };
const admin: KanbanActor = { userId: "admin", isAdmin: true, canReview: true, isStaff: false };

describe("moveVerdict", () => {
  it("lets only the author submit their draft", () => {
    expect(moveVerdict(question("draft", { authorId: "staff" }), "pending", staff)).toBe("allowed");
    expect(moveVerdict(question("draft", { authorId: "admin" }), "pending", staff)).toBe("not-owner");
    expect(moveVerdict(question("draft", { authorId: "staff" }), "pending", manager)).toBe("not-owner");
  });

  it("lets academic staff submit an ownerless legacy draft, but not a manager", () => {
    expect(moveVerdict(question("draft"), "pending", staff)).toBe("allowed");
    expect(moveVerdict(question("draft"), "pending", manager)).toBe("not-owner");
  });

  it("lets only a reviewer approve, and never their own question", () => {
    expect(moveVerdict(question("pending_approval", { authorId: "admin" }), "approved", staff)).toBe("needs-reviewer");
    expect(moveVerdict(question("pending_approval", { authorId: "staff" }), "approved", manager)).toBe("allowed");
    expect(moveVerdict(question("pending_approval", { authorId: "manager" }), "approved", manager)).toBe("not-owner");
  });

  it("lets the platform admin take every step, their own work included", () => {
    expect(moveVerdict(question("draft", { authorId: "staff" }), "pending", admin)).toBe("allowed");
    expect(moveVerdict(question("pending_approval", { authorId: "admin" }), "approved", admin)).toBe("allowed");
  });

  it("archives a published question for a manager unless it is theirs, and for staff only when ownerless", () => {
    const published = (authorId?: string): Question => question("published", { authorId, canArchive: true });
    expect(moveVerdict(published("admin"), "archived", manager)).toBe("allowed");
    expect(moveVerdict(published("manager"), "archived", manager)).toBe("not-owner");
    expect(moveVerdict(published("admin"), "archived", staff)).toBe("needs-reviewer");
    expect(moveVerdict(published(), "archived", staff)).toBe("allowed");
    expect(moveVerdict(published("admin"), "archived", admin)).toBe("allowed");
  });

  it("says a move is not a step whatever the role", () => {
    expect(moveVerdict(question("draft"), "approved", admin)).toBe("not-a-step");
    expect(moveVerdict(question("archived"), "approved", admin)).toBe("not-a-step");
  });
});
