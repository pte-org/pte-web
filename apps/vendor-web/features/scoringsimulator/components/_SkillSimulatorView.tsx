"use client";

import { useEffect, useMemo, useState, type ReactElement } from "react";
import { Button, Chip, ErrorState, Input, LoadingState, Select, useLocale } from "@pte/ui";
import type { ScoreTemplateResponse } from "@pte/api-client";
import { useScoreTemplates } from "@/features/scoretemplate/api";
import { useSkillFormulaVersions } from "@/features/skillformula/api";
import { useTaskTypeName } from "@/features/scoringrubric/hooks/useTaskTypeName";
import { sectionTone } from "../../../lib/chipTones";
import { useSimulateSkillScores } from "../api";
import { SIMULATOR_CONFIG, SIMULATOR_STATUS_LABELS, SKILL_SIMULATOR_TEXT, type SkillSimulatorText } from "../constants";
import {
  defaultTemplate,
  exampleInputs,
  parseAverage,
  skillSimulationRequest,
  templateTaskTypes,
  type AverageInputs,
} from "../skillSimulatorState";
import { SimulatorFrame } from "./_SimulatorFrame";
import { FormulaPicker } from "./_FormulaPicker";
import { FormulaUsedLine } from "./_FormulaUsedLine";
import { SkillScoreCards } from "./_SkillScoreCards";

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));

interface SkillSimulatorFormProps {
  template: ScoreTemplateResponse;
  pickers: ReactElement;
  /** Empty for the active formula. */
  formulaId: string;
  text: SkillSimulatorText;
}

/** Task-type averages of one template in, the server's skill and Overall scores out (debounced as the admin types). */
const SkillSimulatorForm = ({ template, pickers, formulaId, text: T }: SkillSimulatorFormProps): ReactElement => {
  const taskTypeName = useTaskTypeName();
  const taskTypes = useMemo(() => templateTaskTypes(template), [template]);
  const [inputs, setInputs] = useState<AverageInputs>(() => exampleInputs(taskTypes));
  const { mutate, data, variables, isPending, isError, reset } = useSimulateSkillScores();
  const request = useMemo(() => skillSimulationRequest(template.publicId, inputs, formulaId),
    [template.publicId, inputs, formulaId]);

  useEffect(() => {
    reset();
    if (!request) return;
    const timer = setTimeout(() => mutate(request), SIMULATOR_CONFIG.debounceMs);
    return () => clearTimeout(timer);
  }, [request, mutate, reset]);

  const result = request && JSON.stringify(variables) === JSON.stringify(request) && !isPending ? data : undefined;

  const controls = (
    <div className="flex flex-wrap items-end justify-between gap-3">
      {pickers}
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" onClick={() => setInputs(exampleInputs(taskTypes))}>{T.example}</Button>
        <Button variant="ghost" size="sm" onClick={() => setInputs({})}>{T.reset}</Button>
      </div>
    </div>
  );
  const resultPanel = (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-subtle)] p-5 shadow-2xs">
      <h3 className="mb-4 text-base font-semibold text-[var(--ink-primary)]">{T.result}</h3>
      {result ? (
        <div className="space-y-3">
          <FormulaUsedLine result={result} text={T} />
          <SkillScoreCards result={result} taskTypeName={taskTypeName} text={T} />
        </div>
      )
        : isError ? <ErrorState title={T.error} />
        : <p className="text-sm text-[var(--ink-muted)]">{request ? T.pending : T.empty}</p>}
    </div>
  );

  return (
    <SimulatorFrame controls={controls} result={resultPanel}>
      <section className="space-y-3 rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] p-5">
        <div>
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">{T.inputsTitle}</h3>
          <p className="text-xs text-[var(--ink-muted)]">{T.inputsHint}</p>
        </div>
        <ul className="divide-y divide-[var(--shell-border)]">
          {taskTypes.map(({ taskType, skills }) => {
            const valid = parseAverage(inputs[taskType]) !== undefined;
            return (
              <li key={taskType} className="flex flex-wrap items-center justify-between gap-3 py-2.5">
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-medium text-[var(--ink-primary)]">{taskTypeName(taskType)}</p>
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-xs text-[var(--ink-muted)]">{T.countsToward}:</span>
                    {skills.map((skill) => <Chip key={skill} tone={sectionTone(skill)} size="sm">{T[skill]}</Chip>)}
                  </div>
                </div>
                <div className="w-28 shrink-0">
                  <Input type="number" inputMode="decimal" min={0} max={100} step={0.01} aria-label={`${taskTypeName(taskType)} · ${T.average}`}
                    value={inputs[taskType] ?? ""} error={valid ? undefined : T.invalid}
                    onChange={(event) => setInputs((current) => ({ ...current, [taskType]: event.target.value }))} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </SimulatorFrame>
  );
};

/** The skill and Overall simulator: pick a platform exam template and a formula, then type each task type's score. */
export const SkillSimulatorView = (): ReactElement => {
  const { locale } = useLocale();
  const lang = locale === "vi" ? "vi" : "en";
  const T = SKILL_SIMULATOR_TEXT[lang];
  const templatesQuery = useScoreTemplates();
  const templates = templatesQuery.data ?? [];
  const [selectedId, setSelectedId] = useState<string | undefined>(undefined);
  const versions = useSkillFormulaVersions();
  const [formulaId, setFormulaId] = useState("");
  const template = templates.find((candidate) => candidate.publicId === selectedId) ?? defaultTemplate(templates);

  if (templatesQuery.isLoading) return <LoadingState rows={6} />;
  if (templatesQuery.isError || !template) return <ErrorState title={T.loadError} />;

  const pickers = (
    <div className="flex flex-wrap items-end gap-3">
      <div className="w-80 max-w-full">
      <Select label={T.template} size="sm" value={template.publicId} onChange={(event) => setSelectedId(event.target.value)}
        options={templates.map((candidate) => ({ value: candidate.publicId, label: fill(T.templateOption, {
          name: candidate.name, version: candidate.version,
          status: SIMULATOR_STATUS_LABELS[candidate.status]?.[lang] ?? candidate.status }) }))} />
      </div>
      <FormulaPicker versions={versions.data ?? []} value={formulaId} onChange={setFormulaId} lang={lang} text={T} />
    </div>
  );
  return (
    <SkillSimulatorForm key={template.publicId} template={template} pickers={pickers} formulaId={formulaId} text={T} />
  );
};
