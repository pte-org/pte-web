import { ApiError, getUserFacingApiErrorMessage, getUserMessageLanguage } from "@pte/api-client";
import { SCORE_TEMPLATE_ERROR_MESSAGES } from "./constants";
import { describeTemplateValidation } from "./templateValidationReasons";

/** The save endpoint rejects a skill-weight column that does not total exactly 100. */
const WEIGHT_TOTAL_PATTERN = /must total exactly 100/i;

/**
 * Keeps score-template/profile codes useful for control flow while presenting
 * non-technical guidance to authors and platform administrators.
 */
export function getScoreTemplateErrorMessage(error: unknown, fallback: string): string {
  if (error instanceof ApiError && error.code) {
    // Name what is wrong (missing task type, part time, retired type...) rather than "not ready yet".
    if (error.code === "SCORE_TEMPLATE_VALIDATION_FAILED") {
      const reasons = describeTemplateValidation(error.message, getUserMessageLanguage() === "vi" ? "vi" : "en");
      if (reasons) return reasons;
    }
    if (
      error.code === "SCORE_TEMPLATE_VALIDATION_FAILED" &&
      WEIGHT_TOTAL_PATTERN.test(error.message)
    ) {
      return SCORE_TEMPLATE_ERROR_MESSAGES.SKILL_WEIGHT_TOTAL_NOT_100;
    }
    const message = SCORE_TEMPLATE_ERROR_MESSAGES[error.code];
    if (message) return message;
  }
  return getUserFacingApiErrorMessage(error, fallback);
}
