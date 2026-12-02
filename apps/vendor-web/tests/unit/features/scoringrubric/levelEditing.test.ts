import { describe, expect, it } from "vitest";
import type { RubricTaskParameters } from "@pte/api-client";
import {
  levelState, levelTextsOf, levelsLookValid, restoreTrait, thresholdsValid, topLevelOf, withLevelText, withThreshold, withTopLevel,
} from "../../../../features/scoringrubric/levelEditing";
import { parametersFromRubrics } from "../../../../features/scoringrubric/versionEditing";
import { rubric, trait } from "./fixtures";

const levels = (texts: string[]) => texts.map((text, level) => ({ level, text }));
const pearson = levels(["none", "low", "mid", "high"]);
const ai = trait("CONTENT", 3, false, { levels: pearson, pearsonLevels: pearson, scaleEditable: true, thresholdKind: "NONE",
  thresholds: [], pearsonThresholds: [] });
const azureLevels = levels(["p0", "p1", "p2", "p3", "p4", "p5"]);
const azure = trait("PRONUNCIATION", 5, false, { source: "AZURE", levels: azureLevels, pearsonLevels: azureLevels, scaleEditable: true,
  thresholdKind: "AZURE_SCORE", thresholds: [30, 45, 60, 75, 90], pearsonThresholds: [30, 45, 60, 75, 90] });
const form = trait("FORM", 2, false, { source: "MECHANICAL", levels: levels(["f0", "f1", "f2"]), scaleEditable: false, thresholdKind: "NONE" });
const base = (): RubricTaskParameters => ({ traitWeights: { CONTENT: 3, PRONUNCIATION: 5 }, traitScales: { CONTENT: 3, PRONUNCIATION: 5 },
  formBands: null, gateEnabled: {} });

describe("level editing", () => {
  it("an untouched version sends exactly the parameters it was read with", () => {
    const value = parametersFromRubrics([rubric("DESCRIBE_IMAGE", ["SPEAKING"], { traits: [ai, azure] })]).taskTypes.DESCRIBE_IMAGE;
    expect(value).not.toHaveProperty("levelTexts");
    expect(value).not.toHaveProperty("levelThresholds");
  });
  it("a read version with its own levels sends them back", () => {
    const own = { ...azure, maxScore: 6, levels: levels(["a", "b", "c", "d", "e", "f", "g"]), thresholds: [30, 45, 60, 75, 90, 95] };
    const value = parametersFromRubrics([rubric("DI", ["SPEAKING"], { traits: [ai, own] })]).taskTypes.DI;
    expect(value.levelTexts).toEqual({ PRONUNCIATION: ["a", "b", "c", "d", "e", "f", "g"] });
    expect(value.levelThresholds).toEqual({ PRONUNCIATION: [30, 45, 60, 75, 90, 95] });
    expect(value.traitScales.PRONUNCIATION).toBe(6);
  });
  it("raising the top level adds an empty level, lowering drops levels, and back to Pearson sends nothing", () => {
    const raised = withTopLevel(ai, base(), 4);
    expect(levelTextsOf(ai, raised)).toEqual(["none", "low", "mid", "high", ""]);
    expect(raised.traitScales.CONTENT).toBe(4);
    expect(levelState(ai, raised, 4)).toBe("new");
    expect(levelsLookValid(ai, raised)).toBe(false);
    const lowered = withTopLevel(ai, raised, 2);
    expect(levelTextsOf(ai, lowered)).toEqual(["none", "low", "mid"]);
    const back = withTopLevel(ai, lowered, 3);
    expect(back).not.toHaveProperty("levelTexts");
    expect(topLevelOf(ai, back)).toBe(3);
  });
  it("an edited text is marked and restoring it removes the override", () => {
    const edited = withLevelText(ai, base(), 1, "changed");
    expect(edited.levelTexts).toEqual({ CONTENT: ["none", "changed", "mid", "high"] });
    expect(levelState(ai, edited, 1)).toBe("edited");
    expect(withLevelText(ai, edited, 1, "low")).not.toHaveProperty("levelTexts");
    expect(restoreTrait(ai, edited)).not.toHaveProperty("levelTexts");
  });
  it("an Azure trait gets one threshold per added level and keeps them ascending", () => {
    const raised = withTopLevel(azure, base(), 6);
    expect(raised.levelThresholds?.PRONUNCIATION).toHaveLength(6);
    const set = withThreshold(azure, withLevelText(azure, raised, 6, "top"), 6, 95);
    expect(set.levelThresholds?.PRONUNCIATION).toEqual([30, 45, 60, 75, 90, 95]);
    expect(levelsLookValid(azure, set)).toBe(true);
    expect(levelsLookValid(azure, withThreshold(azure, set, 6, 80))).toBe(false);
  });
  it("a trait with a fixed number of levels ignores a new top level", () => {
    const value = base();
    expect(withTopLevel(form, value, 5)).toBe(value);
  });
  it("thresholds follow the server's rule", () => {
    expect(thresholdsValid([0, 50, 100])).toBe(true);
    expect(thresholdsValid([0, 0, 100])).toBe(false);
    expect(thresholdsValid([10, 101])).toBe(false);
    expect(thresholdsValid([1.5])).toBe(false);
  });
});
