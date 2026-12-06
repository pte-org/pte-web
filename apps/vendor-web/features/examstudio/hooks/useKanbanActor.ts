"use client";

import { useCurrentUser } from "@/features/auth/api";
import { canReviewAcademic, hasAnyRole, isPlatformAdmin } from "@/features/auth/permissions";
import type { KanbanActor } from "../kanbanTransitions";

/** The signed-in user as the boards' ownership rules see them. */
export function useKanbanActor(): KanbanActor {
  const { data: currentUser } = useCurrentUser();
  return {
    userId: currentUser?.publicId ?? null,
    isAdmin: isPlatformAdmin(currentUser?.roles),
    canReview: canReviewAcademic(currentUser?.roles),
    isStaff: hasAnyRole(currentUser?.roles, ["ACADEMIC_STAFF"]),
  };
}
