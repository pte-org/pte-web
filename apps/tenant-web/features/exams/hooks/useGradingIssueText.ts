"use client";

import { useLocale } from "@pte/ui";
import { GRADING_ISSUE_EN, GRADING_ISSUE_VI, type GradingIssueText } from "../messages/gradingIssues";

/** The host's grading-issue text in the language the user picked. */
export const useGradingIssueText = (): GradingIssueText => {
  const { locale } = useLocale();
  return locale === "vi" ? GRADING_ISSUE_VI : GRADING_ISSUE_EN;
};
