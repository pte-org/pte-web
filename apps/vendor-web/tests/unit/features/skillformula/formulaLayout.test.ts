import { describe, expect, it } from "vitest";
import { layoutFormula, type Layout } from "../../../../features/formulaBuilder/formulaLayout";
import { group, number, operator, SEEDED, sum, variable } from "./fixtures";

/** The drawing as text: fractions as [top | bottom], brackets and Σ as written. */
const draw = (layout: Layout | null): string => {
  if (!layout) return "?";
  switch (layout.kind) {
    case "text":
      return layout.text;
    case "row":
      return layout.parts.map(draw).join(" ");
    case "fraction":
      return `[${draw(layout.top)} | ${draw(layout.bottom)}]`;
    case "bracket":
      return `${layout.sum ? "Σ" : ""}(${draw(layout.body)})`;
  }
};

describe("fraction drawing", () => {
  it("draws the seeded formula with one fraction bar", () => {
    expect(draw(layoutFormula(SEEDED))).toBe("10 + 80 × [Σ(w × avg / 100) | Σ(w)]");
  });

  it("keeps the left-to-right meaning of a chain of divisions and multiplications", () => {
    const chain = [number("1"), operator("+"), number("2"), operator("*"), number("3"), operator("/"), number("4"),
      operator("*"), number("5")];

    expect(draw(layoutFormula(chain))).toBe("1 + [2 × 3 | 4] × 5");
  });

  it("keeps brackets that change the order and drops those around a fraction side", () => {
    const sides = [group(number("1"), operator("-"), number("2")), operator("/"),
      group(number("3"), operator("+"), number("4"))];

    expect(draw(layoutFormula(sides))).toBe("[1 − 2 | 3 + 4]");
    expect(draw(layoutFormula([group(number("1"), operator("+"), number("2")), operator("*"), number("3")])))
      .toBe("(1 + 2) × 3");
  });

  it("has nothing to draw until the formula is complete", () => {
    for (const blocks of [[], [number("1"), operator("+")], [operator("+")], [number("1"), number("2"), number("3")],
      [sum()], [group(variable("w"), operator("*"))]]) {
      expect(layoutFormula(blocks)).toBeNull();
    }
  });
});
