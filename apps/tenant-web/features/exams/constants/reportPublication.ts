/** Reason labels for answers that still block publishing results, keyed by the API blocker reason code. */
export const BLOCKER_REASON_LABELS: Record<string, string> = {
  OBJECTIVE_NOT_SCORED: "Objective not scored",
  SCORING_INPUTS_MISSING: "Scoring inputs missing",
  SCORING_METHOD_UNAVAILABLE: "Scoring method unavailable",
  NO_SELECTED_SOURCE: "No score source selected",
  AI_SCORE_NOT_PUBLISHABLE: "AI score not publishable",
  EXAMINER_SCORE_NOT_SUBMITTED: "Examiner score not submitted",
  SELECTED_SCORE_UNAVAILABLE: "Selected score unavailable",
};
