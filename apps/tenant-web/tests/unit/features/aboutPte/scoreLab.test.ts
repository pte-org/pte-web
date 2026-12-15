import { describe, expect, it } from "vitest";
import { initialLabValues } from "../../../../features/aboutPte/hooks/useScoreLab";
import { answerKeyScore, LAB_SPECS } from "../../../../features/aboutPte/constants/labItems";
import { STANDARD_TASK_WEIGHTS } from "../../../../features/aboutPte/constants/scoringWeights";
import { labSpecsOf, scoredByServer, substitutedFormula } from "../../../../features/aboutPte/utils/labRules";
import { clampValues, labAverages, labItemScores, labSamples } from "../../../../features/aboutPte/utils/labScoring";
import { ruleFormula } from "../../../../features/aboutPte/components/_RuleDetail";
import { RULES, serverScores } from "./labServer";

const extreme = (best: boolean) =>
  Object.fromEntries(
    STANDARD_TASK_WEIGHTS.map((task) => [
      task.key,
      LAB_SPECS[task.key].controls.map((c) => (best === (c.key !== "wrongPicks") ? c.max : 0)),
    ]),
  );

describe("score lab item rules", () => {
  it("has a spec for every question type", () => {
    for (const task of STANDARD_TASK_WEIGHTS) expect(LAB_SPECS[task.key], task.key).toBeDefined();
  });

  it("leaves a trait-scored type to the server", () => {
    expect(answerKeyScore(LAB_SPECS.DESCRIBE_IMAGE, [4, 3, 2])).toBeNull();
    expect(labItemScores(initialLabValues(), LAB_SPECS, {}).DESCRIBE_IMAGE).toBeNull();
  });

  it("uses +1/-1 with a floor of 0 for multiple answers", () => {
    const spec = LAB_SPECS.MC_READING_MULTIPLE;
    expect(answerKeyScore(spec, [3, 1])).toBe(67);
    expect(answerKeyScore(spec, [1, 2])).toBe(0);
  });

  it("scores counts as a share of the maximum", () => {
    expect(answerKeyScore(LAB_SPECS.FILL_IN_THE_BLANKS_DROPDOWN, [3])).toBe(75);
    expect(answerKeyScore(LAB_SPECS.WRITE_FROM_DICTATION, [7])).toBe(70);
  });
});

describe("score lab averages", () => {
  const specs = labSpecsOf(RULES);
  // Choices are held within the version's maxima first, as the lab does.
  const averagesOf = (chosen: ReturnType<typeof initialLabValues>) => {
    const values = clampValues(chosen, specs);
    return labAverages(labItemScores(values, specs, RULES, serverScores(labSamples(values, specs, RULES))));
  };

  it("gives 100 for every question type at its best and 0 at its worst", () => {
    for (const task of STANDARD_TASK_WEIGHTS) {
      expect(averagesOf(extreme(true))?.[task.key], task.key).toBe(100);
      expect(averagesOf(extreme(false))?.[task.key], task.key).toBe(0);
    }
  });

  it("starts strictly between the extremes", () => {
    const averages = Object.values(averagesOf(initialLabValues()) ?? {});
    const mean = averages.reduce((sum, average) => sum + average, 0) / averages.length;
    expect(mean).toBeGreaterThan(0);
    expect(mean).toBeLessThan(100);
  });

  it("has no averages until every item has its score", () => {
    expect(labAverages(labItemScores(initialLabValues(), specs, RULES))).toBeNull();
  });
});

describe("score lab rules in force", () => {
  const own = {
    ...RULES,
    DESCRIBE_IMAGE: {
      ...RULES.DESCRIBE_IMAGE,
      traits: RULES.DESCRIBE_IMAGE.traits.map((trait) => (trait.key === "CONTENT" ? { ...trait, max: 4, gate: false } : trait)),
      formula: [
        { type: "VARIABLE" as const, value: "score:ORAL_FLUENCY", children: null },
        { type: "OPERATOR" as const, value: "/", children: null },
        { type: "VARIABLE" as const, value: "max:CONTENT", children: null },
      ],
    },
  };

  it("takes the maxima and gates of the version, and holds a choice within them", () => {
    const specs = labSpecsOf(own);

    expect(specs.DESCRIBE_IMAGE.controls[0]).toEqual({ key: "Content", max: 4, gate: false });
    expect(clampValues({ DESCRIBE_IMAGE: [6, 3, 2] }, specs).DESCRIBE_IMAGE).toEqual([4, 3, 2]);
  });

  it("writes the version's formula with the chosen points in it", () => {
    const specs = labSpecsOf(own);

    expect(substitutedFormula(specs.DESCRIBE_IMAGE, [3, 1, 2], own.DESCRIBE_IMAGE)).toBe("2 ÷ 4");
    expect(substitutedFormula(specs.DESCRIBE_IMAGE, [3, 1, 2], RULES.DESCRIBE_IMAGE)).toBe("(3 + 1 + 2) ÷ 14 × 100");
  });

  it("sends traits under their keys, with the passage length only for a trait scored per word", () => {
    const samples = labSamples(initialLabValues(), labSpecsOf(RULES), RULES);
    const essay = samples.find((sample) => sample.taskType === "WRITE_ESSAY");

    expect(Object.keys(essay?.traitScores ?? {})).toContain("DEVELOPMENT_STRUCTURE_COHERENCE");
    expect(essay?.wordCount).toBeNull();
    expect(samples.find((sample) => sample.taskType === "READ_ALOUD")?.wordCount).toBe(10);
    expect(samples.some((sample) => sample.taskType === "MC_READING_SINGLE")).toBe(false);
  });

  it("asks the server about a right-or-wrong type only once it has its own formula", () => {
    const rule = { taskType: "ANSWER_SHORT_QUESTION", traits: [{ key: "VOCABULARY", max: 1, gate: false }], formula: null, rounding: "HALF_UP" as const };

    expect(scoredByServer(LAB_SPECS.ANSWER_SHORT_QUESTION, rule)).toBe(false);
    expect(scoredByServer(LAB_SPECS.ANSWER_SHORT_QUESTION, { ...rule, formula: own.DESCRIBE_IMAGE.formula })).toBe(true);
  });
});

describe("the rule formula of a question type", () => {
  it("adds every trait up for the default formula, with the version's maxima", () => {
    expect(ruleFormula("DESCRIBE_IMAGE", "Item score", RULES.DESCRIBE_IMAGE))
      .toBe("Item score = (Content + Pronunciation + Oral Fluency) ÷ (4 + 5 + 5 = 14) × 100");
    expect(ruleFormula("READ_ALOUD", "Item score", RULES.READ_ALOUD)).toContain("÷ (N + 5 + 5) × 100");
    expect(ruleFormula("DESCRIBE_IMAGE", "Item score", undefined)).toBeNull();
  });

  it("writes the task type's own formula with trait names and maxima", () => {
    const rule = { ...RULES.DESCRIBE_IMAGE, formula: [
      { type: "VARIABLE" as const, value: "score:ORAL_FLUENCY", children: null },
      { type: "OPERATOR" as const, value: "/", children: null },
      { type: "VARIABLE" as const, value: "max:CONTENT", children: null },
    ] };

    expect(ruleFormula("DESCRIBE_IMAGE", "Item score", rule)).toBe("Item score = Oral Fluency ÷ 4");
  });
});
