import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import type { ItemFormulaCheckRequest, ItemFormulaCheckResponse, RubricTaskParameters } from "@pte/api-client";
import { ItemFormulaTab } from "../../../../features/scoringrubric/components/_ItemFormulaTab";
import { RubricOverviewTab } from "../../../../features/scoringrubric/components/_RubricOverviewTab";
import { VersionDiffPanel } from "../../../../features/scoringrubric/components/_VersionDiffPanel";
import { createBlock } from "../../../../features/formulaBuilder/blockTree";
import { dropProblem } from "../../../../features/formulaBuilder/blockRules";
import { layoutFormula } from "../../../../features/formulaBuilder/formulaLayout";
import {
  defaultItemFormula, EMPTY_TRY, itemFormulaRequests, sampleOf, withItemFormula,
} from "../../../../features/scoringrubric/itemFormula";
import { blockTraitName } from "../../../../features/scoringrubric/itemFormulaKit";
import { ITEM_FORMULA_TEXT } from "../../../../features/scoringrubric/itemFormulaText";
import { useItemFormulaState } from "../../../../features/scoringrubric/hooks/useItemFormulaState";
import type { ItemCheck } from "../../../../features/scoringrubric/hooks/useItemFormulaChecks";
import { RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";
import { parametersFromRubrics } from "../../../../features/scoringrubric/versionEditing";
import { impactScenarios } from "../../../../features/scoringrubric/versionImpact";
import { rubric, trait } from "./fixtures";

const hoisted = vi.hoisted(() => ({
  answer: ((): ItemFormulaCheckResponse | undefined => undefined) as (request: ItemFormulaCheckRequest) => ItemFormulaCheckResponse | undefined,
}));
vi.mock("../../../../features/scoringrubric/versionApi", () => ({
  useImpactSamples: () => [],
  useItemFormulaCheckQueries: (requests: ItemFormulaCheckRequest[]) => requests.map((request) => {
    const data = hoisted.answer(request);
    return { data, isPending: data === undefined, isError: false };
  }),
}));

const T = RUBRIC_EDIT_TEXT.vi;
const C = ITEM_FORMULA_TEXT.vi;
const image = rubric("DESCRIBE_IMAGE", ["SPEAKING"], { traits: [
  trait("CONTENT", 6, false, { displayNameVi: "Nội dung", displayNameEn: "Content" }),
  trait("PRONUNCIATION", 5, false, { displayNameVi: "Phát âm", displayNameEn: "Pronunciation" }),
] });
const KEYS = ["CONTENT", "PRONUNCIATION"];
const plain: RubricTaskParameters = { traitScales: { CONTENT: 6, PRONUNCIATION: 5 }, formBands: null, gateEnabled: {} };
const custom: RubricTaskParameters = { ...plain, itemFormula: defaultItemFormula(KEYS) };
const answer = (overrides: Partial<ItemFormulaCheckResponse> = {}): ItemFormulaCheckResponse => ({
  valid: true, errors: [], violations: [], minValue: 0, maxValue: 100, expression: null,
  sample: { itemScore: 90, gate: null }, ...overrides,
});

const tab = (value: RubricTaskParameters, check: ItemCheck | undefined, disabled = false): string => renderToStaticMarkup(
  <LocaleProvider><ItemFormulaTab rubric={image} value={value} check={check} input={EMPTY_TRY} disabled={disabled} text={T}
    taskSelector={null} onChange={() => undefined} onInput={() => undefined} /></LocaleProvider>,
);
const checked = (result: ItemFormulaCheckResponse): ItemCheck => ({ checking: false, failed: false, result });

describe("item formula parameters", () => {
  it("writes the default out as all points earned over all points possible", () => {
    const layout = layoutFormula(defaultItemFormula(KEYS), (name) => name.toLowerCase());

    expect(layout).toMatchObject({ kind: "row" });
    expect(JSON.stringify(layout)).toContain('"kind":"fraction"');
    expect(JSON.stringify(layout)).toContain("score:content");
    expect(JSON.stringify(layout)).toContain("max:pronunciation");
  });

  it("leaves the default formula and half-up rounding out, as the server stores them", () => {
    expect(withItemFormula(custom, null, "HALF_UP")).toEqual(plain);
    expect(withItemFormula(plain, null, "FLOOR")).toEqual({ ...plain, itemRounding: "FLOOR" });
    expect(JSON.stringify(withItemFormula(custom, custom.itemFormula, "HALF_UP"))).toBe(JSON.stringify(custom));
  });

  it("keeps a stored formula and rounding when a version is loaded to be saved or copied", () => {
    const stored = { ...image, itemFormula: defaultItemFormula(KEYS), itemRounding: "CEILING" as const };

    const value = parametersFromRubrics([stored]).taskTypes.DESCRIBE_IMAGE;

    expect(value.itemFormula).toEqual(defaultItemFormula(KEYS));
    expect(value.itemRounding).toBe("CEILING");
    const untouched = parametersFromRubrics([{ ...image, itemFormula: null, itemRounding: "HALF_UP" }]).taskTypes.DESCRIBE_IMAGE;
    expect(untouched).not.toHaveProperty("itemFormula");
    expect(untouched).not.toHaveProperty("itemRounding");
  });

  it("lets a trait stand anywhere, since there is no Σ to stand inside", () => {
    const variable = createBlock({ type: "VARIABLE", value: "score:CONTENT" });

    expect(dropProblem([], variable, null, { variablesNeedSum: false })).toBeNull();
    expect(dropProblem([], variable, null)).toBe("FORMULA_VARIABLE_OUTSIDE_SUM");
  });

  it("tries points within the maximum, with a word count only for a per-word trait", () => {
    expect(sampleOf(plain, KEYS, { scores: { CONTENT: 9 }, words: 40 }))
      .toEqual({ traitScores: { CONTENT: 6, PRONUNCIATION: 5 }, wordCount: null });
    expect(sampleOf({ ...plain, traitScales: { CONTENT: "PER_WORD", PRONUNCIATION: 5 } }, KEYS, { scores: {}, words: 30 }))
      .toEqual({ traitScores: { CONTENT: 30, PRONUNCIATION: 5 }, wordCount: 30 });
  });

  it("asks about every own formula of an editable version and scores the one on screen", () => {
    const essay = rubric("ESSAY", ["WRITING"], { traits: [trait("CONTENT", 6)] });
    const parameters = { azureBandMappingVersion: 1, taskTypes: { DESCRIBE_IMAGE: custom, ESSAY: plain } };

    const editable = itemFormulaRequests(parameters, [image, essay], { gating: true, shown: "ESSAY", inputs: {} });
    const readOnly = itemFormulaRequests(parameters, [image, essay], { gating: false, shown: null, inputs: {} });

    expect(editable.map((request) => [request.taskType, request.blocks === null, Boolean(request.sample)]))
      .toEqual([["DESCRIBE_IMAGE", false, false], ["ESSAY", true, true]]);
    expect(readOnly).toEqual([]);
  });
});

describe("item formula save gate", () => {
  const Probe = ({ editable }: { editable: boolean }) => {
    const state = useItemFormulaState({ azureBandMappingVersion: 1, taskTypes: { DESCRIBE_IMAGE: custom } }, [image],
      { editable, selected: "DESCRIBE_IMAGE", open: false });
    return <p>{`unchecked=${state.unchecked.join()}`}</p>;
  };

  it("holds saving back until every own formula is known to be usable", () => {
    hoisted.answer = () => undefined;
    expect(renderToStaticMarkup(<Probe editable />)).toContain("unchecked=DESCRIBE_IMAGE<");
    hoisted.answer = () => answer({ valid: false });
    expect(renderToStaticMarkup(<Probe editable />)).toContain("unchecked=DESCRIBE_IMAGE<");
    hoisted.answer = () => answer();
    expect(renderToStaticMarkup(<Probe editable />)).toContain("unchecked=<");
  });

  it("holds nothing back on a version that cannot change", () => {
    hoisted.answer = () => answer({ valid: false });
    expect(renderToStaticMarkup(<Probe editable={false} />)).toContain("unchecked=<");
  });
});

describe("item formula tab", () => {
  it("draws the default formula in trait names, without blocks, and tries it", () => {
    const html = tab(plain, checked(answer()));

    expect(html).toContain("data-formula-fraction");
    expect(html).toContain("Nội dung: đạt");
    expect(html).toContain("Phát âm: tối đa");
    expect(html).not.toContain(C.paletteTitle);
    expect(html).toMatch(/data-formula-score[^>]*>90</);
    expect(html).toMatch(/data-formula-range[^>]*>0 – 100</);
  });

  it("names each try-out field and says the most it takes beside it", () => {
    const html = tab(plain, checked(answer()));

    expect(html).toContain('for="try-trait-CONTENT"');
    expect(html).toMatch(/id="try-trait-CONTENT-max"[^>]*>\/6</);
    expect(html).toMatch(/id="try-trait-PRONUNCIATION-max"[^>]*>\/5</);
    expect(html).toContain('aria-describedby="try-trait-CONTENT-max"');
    expect(html).not.toContain("nhập số nguyên");
  });

  it("offers a row of blocks per trait for a custom formula", () => {
    const html = tab(custom, checked(answer()));

    expect(html).toContain(C.paletteTitle);
    for (const name of ["Nội dung", "Phát âm"]) expect(html).toContain(`aria-label="${name}"`);
    expect(html).toContain(`>${C.chipScore}<`);
    expect(html).toContain(`>${C.chipMax}<`);
    expect(html).not.toContain(C.blockSum);
  });

  it("keeps the custom formula on one line and draws it underneath", () => {
    const html = tab(custom, checked(answer()));

    expect(html).toContain("overflow-x-auto whitespace-nowrap");
    expect(html).toContain("flex-nowrap");
    expect(html).toContain(C.previewTitle);
    expect(html).toContain("data-formula-fraction");
  });

  it("draws no preview while the formula is not complete", () => {
    const html = tab({ ...plain, itemFormula: [{ type: "OPERATOR", value: "+", children: null }] }, undefined);

    expect(html).not.toContain(C.previewTitle);
    expect(html).not.toContain("data-formula-fraction");
  });

  it("leaves a trait's bracketed note off the blocks", () => {
    expect(blockTraitName("Nội dung (số từ đúng)")).toBe("Nội dung");
    expect(blockTraitName("Phát âm")).toBe("Phát âm");
  });

  it("draws a custom formula without blocks on a version that cannot change", () => {
    const html = tab(custom, checked(answer()), true);

    expect(html).not.toContain(C.paletteTitle);
    expect(html).toContain("data-formula-fraction");
  });

  const failing = (code: string, overrides: Partial<ItemFormulaCheckResponse>): string => tab(custom, checked(answer({
    valid: false, violations: [{ code, traitScores: { CONTENT: 6, PRONUNCIATION: 5 }, wordCount: null }], ...overrides,
  })));

  it("says how far out of range a formula goes instead of showing a score", () => {
    const html = failing("ITEM_FORMULA_OUT_OF_RANGE", { maxValue: 145.4545 });

    expect(html).toContain("Công thức có thể ra tới 145.45 điểm, vượt mức 100.");
    expect(html).not.toContain("thấp hơn mức 0");
    expect(html).toContain(C.tryInvalid);
    expect(html).toMatch(/data-formula-range[^>]*>0 – 145.45</);
    expect(failing("ITEM_FORMULA_OUT_OF_RANGE", { minValue: -20 })).toContain("ra tới -20 điểm, thấp hơn mức 0.");
    expect(failing("ITEM_FORMULA_OUT_OF_RANGE", { maxValue: 100.001 })).toContain("ra tới 100.001 điểm");
  });

  it("says a formula can divide by zero", () => {
    expect(failing("ITEM_FORMULA_DIVIDE_BY_ZERO", {})).toContain(C.divideByZero);
  });

  it("says which gate zeroed the tried points", () => {
    const html = tab(plain, checked(answer({ sample: { itemScore: 0, gate: "CONTENT" } })));

    expect(html).toContain("0 (điều kiện chặn: Nội dung bằng 0)");
  });
});

describe("item formula on the overview tab", () => {
  const overview = (overrides: Partial<typeof image>): string =>
    renderToStaticMarkup(<LocaleProvider><RubricOverviewTab rubric={{ ...image, ...overrides }} /></LocaleProvider>);

  it("says the default formula in words, joins the traits by + and rounds half up", () => {
    const html = overview({});

    expect(html).toContain("Điểm câu = tổng điểm đạt ÷ tổng điểm tối đa × 100");
    expect(html).toContain("Làm tròn: từ 0,5 trở lên thì làm tròn lên");
    expect(html).toContain(">+</span>");
  });

  it("draws the task type's own formula in place of it, without the + between the traits", () => {
    const html = overview({ itemFormula: defaultItemFormula(KEYS), itemRounding: "FLOOR" });

    expect(html).toContain("data-formula-fraction");
    expect(html).toContain("Nội dung: đạt");
    expect(html).toContain("Phát âm: tối đa");
    expect(html).toContain("Làm tròn: làm tròn xuống");
    expect(html).not.toContain("tổng điểm đạt ÷");
    expect(html).not.toContain('text-lg text-[var(--ink-muted)]">+</span>');
  });
});

describe("item formula changes", () => {
  const names = new Map([["DESCRIBE_IMAGE.CONTENT", "Nội dung"]]);

  it("are shown in words in the diff", () => {
    const html = renderToStaticMarkup(<VersionDiffPanel traitNames={names} text={T} diff={{
      expectedActiveVersionPublicId: "active", diffDigest: "digest", changes: [
        { path: "taskTypes.DESCRIBE_IMAGE.itemFormula", beforeValue: null, afterValue: '"score:CONTENT / max:CONTENT * 100"' },
        { path: "taskTypes.DESCRIBE_IMAGE.itemRounding", beforeValue: null, afterValue: '"CEILING"' },
      ],
    }} />);

    expect(html).toContain("Nội dung: đạt ÷ Nội dung: tối đa × 100");
    expect(html).toContain(T.defaultFormula);
    expect(html).toContain(T.changeFormula);
    expect(html).toContain(T.roundingCEILING);
    expect(html).toContain("Half-up");
  });

  it("add a sample with uneven points when a formula changed", () => {
    const changes = [{ path: "taskTypes.DESCRIBE_IMAGE.itemFormula", beforeValue: null, afterValue: '"1"' }];

    const uneven = impactScenarios(image, changes).find((entry) => entry.kind === "UNEVEN");

    expect(uneven?.request.traitScores).toEqual({ CONTENT: 6, PRONUNCIATION: 1 });
    expect(impactScenarios(image, []).map((entry) => entry.kind)).toEqual(["MAX", "MID"]);
  });
});
