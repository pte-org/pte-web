import { describe, expect, it } from "vitest";
import { SKILLS, STANDARD_TASK_WEIGHTS } from "../../../../features/aboutPte/constants/scoringWeights";
import { SIM_TASKS, TASK_NAMES } from "../../../../features/aboutPte/constants/miniExam";
import {
  evaluateRequest,
  filledBody,
  isPteScale,
  scaleProgress,
  scoredResult,
  taskAverages,
} from "../../../../features/aboutPte/utils/scoringEngine";
import { ABOUT_PTE_EN } from "../../../../features/aboutPte/constants/aboutPteCopy.en";
import { ABOUT_PTE_VI } from "../../../../features/aboutPte/constants/aboutPteCopy.vi";
import { OFFICIAL_RULES } from "../../../../features/aboutPte/constants/officialScoring";
import { traitInfoFor } from "../../../../features/aboutPte/constants/traitLevels";
import { TASK_GUIDE } from "../../../../features/aboutPte/constants/taskGuide";
import { ABOUT_PTE_SOURCES } from "../../../../features/aboutPte/constants/aboutPteSources";

describe("standard template weights", () => {
  it("sums every skill column to 100, mirroring migration V24", () => {
    for (const skill of SKILLS) {
      const total = STANDARD_TASK_WEIGHTS.reduce((sum, task) => sum + task[skill], 0);
      expect(total, skill).toBeCloseTo(100, 5);
    }
  });

  it("keeps overall weight as the mean of the four skill weights", () => {
    for (const task of STANDARD_TASK_WEIGHTS) {
      const mean = SKILLS.reduce((sum, skill) => sum + task[skill], 0) / 4;
      expect(task.overall, task.key).toBeCloseTo(mean, 1);
    }
  });
});

describe("what is sent to be scored", () => {
  it("counts blanks as 0 in the task average", () => {
    expect(taskAverages({ A: [100, 0, 50], B: [] })).toEqual({ A: 50 });
  });

  it("sends the four skills with only the weighted task types that have an average", () => {
    const { skills } = evaluateRequest(SIM_TASKS, { WRITE_FROM_DICTATION: 50 });

    expect(skills.map((skill) => skill.skill)).toEqual([...SKILLS]);
    expect(skills.find((skill) => skill.skill === "writing")?.terms)
      .toEqual([{ taskType: "WRITE_FROM_DICTATION", weight: 26, average: 50 }]);
    expect(skills.find((skill) => skill.skill === "listening")?.terms)
      .toEqual([{ taskType: "WRITE_FROM_DICTATION", weight: 14, average: 50 }]);
    expect(skills.find((skill) => skill.skill === "reading")?.terms).toEqual([]);
  });
});

describe("what comes back", () => {
  it("is blank until the server has answered, keeping the averages", () => {
    const result = scoredResult({ READ_ALOUD: 80 });

    expect(result.taskAverages).toEqual({ READ_ALOUD: 80 });
    expect(result.overall.score).toBeNull();
    for (const skill of SKILLS) expect(result.skills[skill]).toEqual({ score: null, scaleMin: null, scaleMax: null, sums: [] });
  });

  it("is read by skill name, whatever scale the formula has", () => {
    const result = scoredResult({}, { expression: "x", rounding: "HALF_UP",
      skills: [{ skill: "reading", score: 150, scaleMin: 0, scaleMax: 200, sums: [] }],
      overall: { score: 140, scaleMin: 0, scaleMax: 200 } });

    expect(result.skills.reading.score).toBe(150);
    expect(result.skills.speaking.score).toBeNull();
    expect(isPteScale(result.overall)).toBe(false);
    expect(scaleProgress(result.skills.reading)).toEqual({ value: 150, max: 200 });
    expect(scaleProgress({ score: 50, scaleMin: 10, scaleMax: 90 })).toEqual({ value: 40, max: 80 });
    expect(isPteScale({ score: 50, scaleMin: 10, scaleMax: 90 })).toBe(true);
  });

  it("writes a task type's numbers into the body of a sum", () => {
    expect(filledBody("w * avg / 100", 26, 66.6666667)).toBe("26 × 66.67 ÷ 100");
  });
});

describe("copy catalogs", () => {
  it("keeps VI and EN in the same shape", () => {
    expect(ABOUT_PTE_VI.hero.toc).toHaveLength(ABOUT_PTE_EN.hero.toc.length);
    expect(ABOUT_PTE_VI.comparison.rows).toHaveLength(ABOUT_PTE_EN.comparison.rows.length);
    expect(ABOUT_PTE_VI.simulation.stages).toHaveLength(ABOUT_PTE_EN.simulation.stages.length);
    for (const task of SIM_TASKS) {
      expect(TASK_NAMES[task.key], task.key).toBeTruthy();
      expect(TASK_GUIDE[task.key]?.vi, task.key).toBeTruthy();
    }
  });

  it("cites only sources that exist", () => {
    const ids = new Set(ABOUT_PTE_SOURCES.map((source) => source.id));
    const cited = JSON.stringify(ABOUT_PTE_EN).match(/"src":\[[\d,]*\]/g) ?? [];
    for (const group of cited) {
      for (const id of group.match(/\d+/g) ?? []) expect(ids.has(Number(id)), id).toBe(true);
    }
  });
});

describe("official scoring rules", () => {
  it("describes every question type in both languages with a Score Guide page", () => {
    for (const task of STANDARD_TASK_WEIGHTS) {
      const rule = OFFICIAL_RULES[task.key];
      expect(rule, task.key).toBeDefined();
      expect(rule.en && rule.vi, task.key).toBeTruthy();
      expect(rule.page, task.key).toBeGreaterThanOrEqual(15);
      expect(rule.page, task.key).toBeLessThanOrEqual(44);
    }
  });

  it("gates exactly the trait-scored tasks the Score Guide gates on Content or Form", () => {
    const gated = Object.entries(OFFICIAL_RULES).filter(([, rule]) => rule.gate).map(([key]) => key).sort();
    expect(gated).toEqual([
      "DESCRIBE_IMAGE",
      "RESPOND_TO_A_SITUATION",
      "RE_TELL_LECTURE",
      "SUMMARIZE_GROUP_DISCUSSION",
      "SUMMARIZE_SPOKEN_TEXT",
      "SUMMARIZE_WRITTEN_TEXT",
      "WRITE_ESSAY",
    ]);
  });

  it("has a description with levels for every trait of every question type", () => {
    for (const [key, rule] of Object.entries(OFFICIAL_RULES)) {
      for (const trait of rule.traits) {
        const info = traitInfoFor(key, trait.name);
        expect(info, `${key}:${trait.name}`).toBeDefined();
        expect(info?.meaning.vi, `${key}:${trait.name}`).toBeTruthy();
        expect(info?.levels.length, `${key}:${trait.name}`).toBeGreaterThan(1);
      }
    }
  });
});
