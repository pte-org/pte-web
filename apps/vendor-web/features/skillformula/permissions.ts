import type { SkillFormulaStatus } from "@pte/api-client";

const AUTHOR_ROLES = ["PLATFORM_ADMIN", "ACADEMIC_MANAGER", "ACADEMIC_STAFF", "PLATFORM_AUTHOR"];
const ADMIN_ROLE = "PLATFORM_ADMIN";
const MANAGER_ROLE = "ACADEMIC_MANAGER";

export interface FormulaActions {
  create: boolean;
  edit: boolean;
  submit: boolean;
  activate: boolean;
  reject: boolean;
  discard: boolean;
}

/** What to offer; the API applies the same rules to every write. */
export function formulaActions(status: SkillFormulaStatus, roles: readonly string[], own: boolean): FormulaActions {
  const author = roles.some((role) => AUTHOR_ROLES.includes(role));
  const admin = roles.includes(ADMIN_ROLE);
  const decider = admin || roles.includes(MANAGER_ROLE);
  const changeable = status === "DRAFT" || status === "REJECTED";
  return {
    create: author,
    edit: author && changeable,
    // A rejected version goes back to review in one step: saving reopens it as a draft, then it is submitted.
    submit: author && changeable,
    // Below the platform admin nobody activates their own version.
    activate: status === "PENDING" && decider && (admin || !own),
    reject: status === "PENDING" && decider,
    discard: author && status === "DRAFT",
  };
}
