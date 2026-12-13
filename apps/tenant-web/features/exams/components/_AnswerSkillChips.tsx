import type { ReactElement } from "react";
import { useLocale } from "@pte/ui";
import { ATTEMPT_SCORE_TEXT as T, SKILL_TONES } from "../constants/attemptReviews";

/** The skill scores one answer counts towards, as small text chips; a dash when it counts towards none. */
export const AnswerSkillChips = ({ skills = [] }: { skills?: string[] }): ReactElement => {
  const { t } = useLocale();
  if (skills.length === 0) return <span>{T.NO_SCORE}</span>;

  return (
    <span className="flex flex-wrap gap-1">
      {skills.map((skill) => (
        <span
          key={skill}
          className={`whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${SKILL_TONES[skill] ?? ""}`}
        >
          {t(`tenant.attemptScore.skill.${skill}`, T.SKILL_LABELS[skill] ?? skill)}
        </span>
      ))}
    </span>
  );
};
