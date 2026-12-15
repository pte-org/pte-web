import type { PublishedItemSample } from "@pte/api-client";
import { LAB_SPECS, READ_ALOUD_SAMPLE_WORDS } from "../../../../features/aboutPte/constants/labItems";
import { traitKeyOf, type ItemRules } from "../../../../features/aboutPte/utils/labRules";

/** The rules of the version in force: the built-in controls, except that Describe Image's Content is out of 4. */
export const RULES: ItemRules = Object.fromEntries(
  Object.entries(LAB_SPECS)
    .filter(([, spec]) => spec.rule === "traits")
    .map(([taskType, spec]) => [taskType, {
      taskType,
      traits: spec.controls.map((control) => ({
        key: traitKeyOf(control.key),
        max: taskType === "READ_ALOUD" && control.key === "Content" ? null
          : taskType === "DESCRIBE_IMAGE" && control.key === "Content" ? 4 : control.max,
        gate: control.gate ?? false,
      })),
      formula: null,
      rounding: "HALF_UP" as const,
    }]),
);

/** Scores samples with the default formula and the gates, as the server does. */
export const serverScores = (samples: readonly PublishedItemSample[]): Record<string, number> =>
  Object.fromEntries(samples.map(({ taskType, traitScores, wordCount }) => {
    const traits = RULES[taskType].traits;
    if (traits.some((trait) => trait.gate && traitScores[trait.key] === 0)) return [taskType, 0];
    const achieved = traits.reduce((sum, trait) => sum + traitScores[trait.key], 0);
    const maximum = traits.reduce((sum, trait) => sum + (trait.max ?? wordCount ?? READ_ALOUD_SAMPLE_WORDS), 0);
    return [taskType, Math.round((achieved / maximum) * 100)];
  }));
