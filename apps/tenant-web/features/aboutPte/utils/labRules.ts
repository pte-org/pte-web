import { writeItemFormula, type PublishedItemRule } from "@pte/api-client";
import { LAB_SPECS, READ_ALOUD_SAMPLE_WORDS, type LabSpec } from "../constants/labItems";

/*
 * The score lab's controls as the rubric version in force has them: its maxima, its zero gates and, per task type,
 * its own formula. The scores themselves come from the server.
 */

export type LabSpecs = Readonly<Record<string, LabSpec>>;
export type ItemRules = Readonly<Record<string, PublishedItemRule>>;

/** "Development, Structure & Coherence" is the trait `DEVELOPMENT_STRUCTURE_COHERENCE`. */
export const traitKeyOf = (name: string): string => name.toUpperCase().replace(/[^A-Z]+/g, "_");

const specOf = (spec: LabSpec, rule: PublishedItemRule | undefined): LabSpec => {
  if (!rule || spec.rule !== "traits") return spec;
  return {
    ...spec,
    controls: spec.controls.map((control) => {
      const trait = rule.traits.find((candidate) => candidate.key === traitKeyOf(control.key));
      // A trait scored per word has no fixed maximum: the lab's sample passage gives it one.
      return trait ? { key: control.key, max: trait.max ?? READ_ALOUD_SAMPLE_WORDS, gate: trait.gate } : control;
    }),
  };
};

/** The built-in controls until the rules arrive. */
export const labSpecsOf = (rules: ItemRules = {}): LabSpecs =>
  Object.fromEntries(Object.entries(LAB_SPECS).map(([key, spec]) => [key, specOf(spec, rules[key])]));

/** Trait-scored types, and a right-or-wrong type with one trait once it is given its own formula. */
export const scoredByServer = (spec: LabSpec, rule: PublishedItemRule | undefined): boolean =>
  spec.rule === "traits" || (spec.rule === "single" && Boolean(rule?.formula) && rule?.traits.length === 1);

/** The formula of a trait-scored sample with its points put in. */
export const substitutedFormula = (spec: LabSpec, values: readonly number[], rule: PublishedItemRule): string => {
  if (!rule.formula) {
    const maximum = spec.controls.reduce((sum, control) => sum + control.max, 0);
    return `(${values.join(" + ")}) ÷ ${maximum} × 100`;
  }
  return writeItemFormula(rule.formula, (name) => {
    const [kind, key] = name.split(":");
    const index = spec.controls.findIndex((control) => traitKeyOf(control.key) === key);
    return String(kind === "score" ? values[index] : spec.controls[index]?.max);
  });
};
