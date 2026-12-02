import { EDITABLE_STATUSES } from "./versionConstants";
import { versionActions } from "./versionEditing";

export type VersionMenuAction = "EDIT" | "CLONE" | "SUBMIT" | "REVIEW" | "DISCARD";

const ACTIVE_STATUS = "ACTIVE";
const DRAFT_STATUS = "DRAFT";

/**
 * A row's actions besides "View", which every row shows as its own button; in menu order. A draft or rejected version
 * the user may edit opens in the editor. A past, pending or rejected version can seed a new draft, which is the
 * only way to bring one back; the active version is not offered here because the list's own button already makes a
 * draft from it. A draft can be sent for review or discarded, and a pending one is reviewed in the editor.
 */
export function versionMenuActions(status: string, roles: readonly string[]): VersionMenuAction[] {
  const mayEdit = versionActions(DRAFT_STATUS, roles, false).edit;
  const mayReview = versionActions("PENDING", roles, false).activate;
  const actions: VersionMenuAction[] = mayEdit && EDITABLE_STATUSES.includes(status) ? ["EDIT"] : [];
  if (mayEdit && status !== DRAFT_STATUS && status !== ACTIVE_STATUS) actions.push("CLONE");
  if (mayEdit && status === DRAFT_STATUS) actions.push("SUBMIT", "DISCARD");
  if (mayReview && status === "PENDING") actions.push("REVIEW");
  return actions;
}
