"use client";

import type { ReactElement } from "react";
import type { SkillScoreResponse } from "@pte/api-client";
import {
  Alert,
  AllSectionsIcon,
  BookOpenIcon,
  HeadphoneIcon,
  LoadingState,
  MicIcon,
  PencilIcon,
  useLocale,
} from "@pte/ui";
import { useAttemptReport } from "../api/attemptReport";
import { ATTEMPT_SCORE_TEXT as T, SKILL_TONES } from "../constants/attemptReviews";

interface AttemptScoreSummaryProps {
  attemptPublicId: string;
}

interface CardStyle {
  icon: typeof MicIcon;
  tone: string;
}

/** The same icons and colours as the section tabs of the admin pages. */
const OVERALL_STYLE: CardStyle = {
  icon: AllSectionsIcon,
  tone: "bg-[var(--surface-card)] text-[var(--ink-secondary)]",
};
const SKILL_STYLES: Record<string, CardStyle> = {
  SPEAKING: { icon: MicIcon, tone: SKILL_TONES.SPEAKING },
  WRITING: { icon: PencilIcon, tone: SKILL_TONES.WRITING },
  READING: { icon: BookOpenIcon, tone: SKILL_TONES.READING },
  LISTENING: { icon: HeadphoneIcon, tone: SKILL_TONES.LISTENING },
};

interface ScoreCardProps {
  style: CardStyle;
  label: string;
  result: SkillScoreResponse;
  insufficientLabel: string;
}

const ScoreCard = ({ style, label, result, insufficientLabel }: ScoreCardProps): ReactElement => (
  <div className="rounded-md bg-[var(--surface-subtle)] p-4">
    <div className="flex items-center gap-2.5">
      <span className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${style.tone}`}>
        <style.icon className="h-4 w-4" />
      </span>
      <span className="text-xs font-medium uppercase tracking-wide text-[var(--ink-secondary)]">
        {label}
      </span>
    </div>
    <div className="mt-2 text-2xl font-semibold text-[var(--ink-primary)]">
      {result.sufficientData && result.score !== null ? result.score : T.NO_SCORE}
    </div>
    {!result.sufficientData && (
      <div className="mt-1 text-xs text-[var(--ink-muted)]">{insufficientLabel}</div>
    )}
  </div>
);

/** The one scale every score is on; null when the report has none or the scores are on different ones. */
const sharedScale = (results: SkillScoreResponse[]): string | null => {
  const scales = new Set(
    results.flatMap(({ scaleMin, scaleMax }) =>
      scaleMin != null && scaleMax != null ? [`${scaleMin} – ${scaleMax}`] : [],
    ),
  );
  return scales.size === 1 ? [...scales][0] : null;
};

/** One student's overall and per-skill scores, shown above the answers of that attempt. */
export const AttemptScoreSummary = ({
  attemptPublicId,
}: AttemptScoreSummaryProps): ReactElement => {
  const { t } = useLocale();
  const { data: report, isLoading, isError } = useAttemptReport(attemptPublicId);

  const skillLabel = (skill: string): string =>
    t(`tenant.attemptScore.skill.${skill}`, T.SKILL_LABELS[skill] ?? skill);
  const insufficientLabel = t("tenant.attemptScore.insufficient", T.INSUFFICIENT);
  const scale = report
    ? sharedScale([...(report.overall ? [report.overall] : []), ...report.communicativeSkills])
    : null;

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-base font-semibold text-[var(--ink-primary)]">
          {t("tenant.attemptScore.title", T.TITLE)}
        </h3>
        {report && !report.published && (
          <span className="text-xs font-medium text-[var(--ink-secondary)]">
            {t("tenant.attemptScore.provisional", T.PROVISIONAL)}
          </span>
        )}
      </div>
      {isLoading && <LoadingState rows={1} />}
      {isError && <Alert tone="error">{t("tenant.attemptScore.error", T.ERROR)}</Alert>}
      {report && (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {report.overall && (
            <ScoreCard
              style={OVERALL_STYLE}
              label={t("tenant.attemptScore.overall", T.OVERALL)}
              result={report.overall}
              insufficientLabel={insufficientLabel}
            />
          )}
          {report.communicativeSkills.map((skill) => (
            <ScoreCard
              key={skill.skill}
              style={SKILL_STYLES[skill.skill] ?? OVERALL_STYLE}
              label={skillLabel(skill.skill)}
              result={skill}
              insufficientLabel={insufficientLabel}
            />
          ))}
        </div>
      )}
      {scale && (
        <p className="text-xs text-[var(--ink-secondary)]">
          {t("tenant.attemptScore.scale", T.SCALE)}: {scale}
        </p>
      )}
      {report?.includesUnselectedAiScores && (
        <p className="text-xs text-[var(--ink-secondary)]">
          {t("tenant.attemptScore.unselectedAiNote", T.UNSELECTED_AI_NOTE)}
        </p>
      )}
      {report && !report.overall && (
        <p className="text-xs text-[var(--ink-secondary)]">
          {t("tenant.attemptScore.overallNote", T.OVERALL_NOTE)}
        </p>
      )}
    </section>
  );
};
