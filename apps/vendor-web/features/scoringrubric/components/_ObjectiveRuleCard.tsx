"use client";

import type { ReactElement } from "react";
import { useScoringRubricText } from "../hooks/useScoringRubricText";
import type { RubricObjectiveRuleResponse } from "../types";
import { RubricSection } from "./_RubricSection";

interface ObjectiveRuleCardProps {
  rule: RubricObjectiveRuleResponse;
}

/** The answer-key rule of the version, as the server describes the policy it scores with. */
export const ObjectiveRuleCard = ({ rule }: ObjectiveRuleCardProps): ReactElement => {
  const { messages: M, locale } = useScoringRubricText();
  const description = locale === "vi" ? rule.descriptionVi : rule.descriptionEn ?? rule.descriptionVi;

  return (
    <RubricSection title={M.objectiveTitle}>
      <p className="text-sm text-[var(--ink-primary)]">{description}</p>
      <p className="text-xs text-[var(--ink-secondary)]">
        {M.objectiveCode}: <span className="font-mono">{rule.code}</span>
      </p>
      <p className="text-xs text-[var(--ink-secondary)]">{M.objectiveHint}</p>
    </RubricSection>
  );
};
