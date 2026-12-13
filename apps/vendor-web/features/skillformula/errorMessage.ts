import { ApiError, getUserFacingApiErrorMessage } from "@pte/api-client";
import type { SkillFormulaMessages } from "./messages/en";

const MESSAGE_BY_CODE: Readonly<Record<string, keyof SkillFormulaMessages>> = {
  SKILL_FORMULA_VERSION_CONCURRENT_CHANGE: "staleError",
  SKILL_FORMULA_VERSION_IMMUTABLE: "staleError",
  SKILL_FORMULA_VERSION_STATUS_INVALID: "staleError",
  SKILL_FORMULA_SELF_APPROVAL_FORBIDDEN: "selfApprovalError",
  SKILL_FORMULA_INVALID: "invalidError",
};

export function skillFormulaError(error: unknown, messages: SkillFormulaMessages): string {
  const key = error instanceof ApiError ? MESSAGE_BY_CODE[error.code ?? ""] : undefined;
  return key ? messages[key] : getUserFacingApiErrorMessage(error, messages.actionError);
}
