import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { RubricSimulationResponse } from "@pte/api-client";
import { CalculationSteps } from "../../../../features/scoringsimulator/components/_CalculationSteps";
import { SIMULATOR_TEXT } from "../../../../features/scoringsimulator/constants";
import { rubric, trait } from "../scoringrubric/fixtures";

const T = SIMULATOR_TEXT.vi;
const task = rubric("REPEAT_SENTENCE", ["SPEAKING"], { traits: [
  trait("CONTENT", 3, false, { displayNameVi: "Nội dung" }),
  trait("PRONUNCIATION", 5, false, { displayNameVi: "Phát âm" }),
  trait("FLUENCY", 5, false, { displayNameVi: "Trôi chảy" }),
] });
const label = (key: string): string => task.traits.find((entry) => entry.key === key)?.displayNameVi ?? key;
const render = (result: RubricSimulationResponse): string => renderToStaticMarkup(
  <LocaleProvider><CalculationSteps result={result} rubric={task} traitLabel={label} text={T} /></LocaleProvider>,
);

describe("CalculationSteps", () => {
  it("writes out every operation with the server's numbers", () => {
    const html = render({ rubricVersionPublicId: "v1", rawScore: 77, formBand: null, scoreTrace: {
      itemScore: 77, rawPercent: 76.92307692307692, gateTriggeredBy: null, contributions: [
        { key: "CONTENT", achieved: 3, max: 3, effectiveWeight: 3, weightedContribution: 3 },
        { key: "PRONUNCIATION", achieved: 3, max: 5, effectiveWeight: 5, weightedContribution: 3 },
        { key: "FLUENCY", achieved: 4, max: 5, effectiveWeight: 5, weightedContribution: 4 },
      ] }, totalContribution: 10, totalWeight: 13 });
    expect(html).toContain("5 × 3 ÷ 5 = 3");
    expect(html).toContain("3 + 3 + 4 = 10");
    expect(html).toContain("3 + 5 + 5 = 13");
    expect(html).toContain("10 ÷ 13 × 100 = 76,9231");
    expect(html).toContain("76,9231 → 77");
    expect(html).toContain("Điểm câu = 77 / 100");
  });

  it("stops at the gate, as the server does", () => {
    const html = render({ rubricVersionPublicId: "v1", rawScore: 0, formBand: null, scoreTrace: {
      itemScore: 0, rawPercent: 0, gateTriggeredBy: "CONTENT", contributions: [
        { key: "CONTENT", achieved: 0, max: 3, effectiveWeight: 3, weightedContribution: 0 },
      ] } });
    expect(html).toContain("Nội dung đạt 0 và là điều kiện chặn");
    expect(html).not.toContain(T.stepRound);
  });
});
