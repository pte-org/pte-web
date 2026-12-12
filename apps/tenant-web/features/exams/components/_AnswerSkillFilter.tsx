import type { ReactElement } from "react";
import { Select, useLocale } from "@pte/ui";
import { ANSWER_TABLE_HEADERS, ANSWERS_SECTION_TEXT } from "../constants/answers";
import { ATTEMPT_SCORE_TEXT } from "../constants/attemptReviews";

interface AnswerSkillFilterProps {
  value: string;
  onChange: (skill: string) => void;
}

/** Narrows the answers to those that count towards one skill score; empty means every answer. */
export const AnswerSkillFilter = ({ value, onChange }: AnswerSkillFilterProps): ReactElement => {
  const { t } = useLocale();
  const options = [
    { value: "", label: t("tenant.answers.allSkills", ANSWERS_SECTION_TEXT.SKILL_FILTER_ALL) },
    ...Object.entries(ATTEMPT_SCORE_TEXT.SKILL_LABELS).map(([skill, label]) => ({
      value: skill,
      label: t(`tenant.attemptScore.skill.${skill}`, label),
    })),
  ];

  return (
    <Select
      aria-label={t("tenant.answers.countsFor", ANSWER_TABLE_HEADERS.COUNTS_FOR)}
      value={value}
      options={options}
      onChange={(event) => onChange(event.target.value)}
    />
  );
};
