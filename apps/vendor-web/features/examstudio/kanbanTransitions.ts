import type { Question, QuestionStatus } from "../questionbank/types";

export type KanbanColumn = "draft" | "pending" | "approved" | "archived";

export const KANBAN_COLUMNS: readonly KanbanColumn[] = ["draft", "pending", "approved", "archived"];

const COLUMN_OF: Record<QuestionStatus, KanbanColumn> = {
  draft: "draft",
  pending_approval: "pending",
  published: "approved",
  archived: "archived",
};

/** The question status each column holds. */
export const STATUS_OF_COLUMN: Record<KanbanColumn, QuestionStatus> = {
  draft: "draft",
  pending: "pending_approval",
  approved: "published",
  archived: "archived",
};

export const columnOf = (question: Question): KanbanColumn => COLUMN_OF[question.status];

/** What the API call for a move is; `null` where the lifecycle has no such step. */
export type KanbanAction = "submit" | "approve" | "archive";

const ACTION_BETWEEN: Partial<Record<KanbanColumn, Partial<Record<KanbanColumn, KanbanAction>>>> = {
  draft: { pending: "submit" },
  pending: { approved: "approve" },
  approved: { archived: "archive" },
};

export function actionFor(question: Question, target: KanbanColumn): KanbanAction | null {
  const action = ACTION_BETWEEN[columnOf(question)]?.[target] ?? null;
  // Only some approved questions may be archived (e.g. not while a template still depends on them).
  if (action === "archive" && question.canArchive === false) return null;
  return action;
}

export const needsReviewerRole = (action: KanbanAction): boolean => action === "approve";

/** Who is moving the card, as far as the server's ownership rules care. */
export interface KanbanActor {
  userId: string | null;
  isAdmin: boolean;
  canReview: boolean;
  isStaff: boolean;
}

/** Whether the signed-in user may drop a card on a column, and if not, why. */
export type MoveVerdict = "allowed" | "needs-reviewer" | "not-owner" | "not-a-step";

/**
 * What a lifecycle step asks of the caller: being the author, reviewing someone else's work, or withdrawing a
 * published item (a manager's for another author's, staff only for ownerless legacy ones).
 */
export type StepKind = "author" | "review" | "archive";

/**
 * Mirrors the server for questions, task types and exam templates alike: only the author takes their draft forward
 * (academic staff also keep ownerless legacy drafts), and a reviewer never signs off their own work. The platform
 * admin may do both.
 */
export function ownershipVerdict(kind: StepKind, authorId: string | null | undefined, actor: KanbanActor): MoveVerdict {
  if (actor.isAdmin) return "allowed";
  const isAuthor = !!authorId && authorId === actor.userId;
  if (kind === "author") return isAuthor || (!authorId && actor.isStaff) ? "allowed" : "not-owner";
  if (kind === "archive") {
    if (actor.canReview) return isAuthor ? "not-owner" : "allowed";
    return !authorId && actor.isStaff ? "allowed" : "needs-reviewer";
  }
  if (!actor.canReview) return "needs-reviewer";
  return isAuthor ? "not-owner" : "allowed";
}

export function moveVerdict(question: Question, target: KanbanColumn, actor: KanbanActor): MoveVerdict {
  const action = actionFor(question, target);
  if (action === null) return "not-a-step";
  if (action === "submit") return ownershipVerdict("author", question.authorId, actor);
  if (needsReviewerRole(action)) return ownershipVerdict("review", question.authorId, actor);
  return ownershipVerdict("archive", question.authorId, actor);
}

const NEXT_COLUMN: Partial<Record<KanbanColumn, KanbanColumn>> = { draft: "pending", pending: "approved", approved: "archived" };

/** The column a card's quick button moves it to, when this user may take that step; null otherwise. */
export function nextQuickStep(question: Question, actor: KanbanActor): KanbanColumn | null {
  const target = NEXT_COLUMN[columnOf(question)];
  return target && moveVerdict(question, target, actor) === "allowed" ? target : null;
}
