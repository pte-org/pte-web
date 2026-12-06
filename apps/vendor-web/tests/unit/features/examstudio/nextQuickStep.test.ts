import { describe, expect, it } from "vitest";
import type { Question } from "../../../../features/questionbank/types";
import { nextQuickStep, type KanbanActor } from "../../../../features/examstudio/kanbanTransitions";

// Only the fields the lifecycle rule reads are filled in.
const question = (status: string, extra: Partial<Question> = {}): Question => ({ status, ...extra }) as unknown as Question;
const staff: KanbanActor = { userId: "staff", isAdmin: false, canReview: false, isStaff: true };
const manager: KanbanActor = { userId: "manager", isAdmin: false, canReview: true, isStaff: false };

describe("quick lifecycle button on a board card", () => {
  it("submits a draft only for its author", () => {
    expect(nextQuickStep(question("draft", { authorId: "staff" }), staff)).toBe("pending");
    expect(nextQuickStep(question("draft", { authorId: "someone" }), staff)).toBeNull();
    expect(nextQuickStep(question("draft", { authorId: "staff" }), manager)).toBeNull();
  });

  it("approves a pending question only for a reviewer who did not write it", () => {
    expect(nextQuickStep(question("pending_approval", { authorId: "staff" }), manager)).toBe("approved");
    expect(nextQuickStep(question("pending_approval", { authorId: "manager" }), manager)).toBeNull();
    expect(nextQuickStep(question("pending_approval", { authorId: "manager" }), staff)).toBeNull();
  });

  it("archives an approved question only when it may be archived", () => {
    expect(nextQuickStep(question("published", { canArchive: true }), manager)).toBe("archived");
    expect(nextQuickStep(question("published", { canArchive: false }), manager)).toBeNull();
  });

  it("offers nothing for an archived question", () => {
    expect(nextQuickStep(question("archived"), manager)).toBeNull();
  });
});
