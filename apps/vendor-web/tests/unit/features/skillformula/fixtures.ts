import type { FormulaBlock, SkillFormulaStatus, SkillFormulaVersionResponse } from "@pte/api-client";

export const number = (value: string): FormulaBlock => ({ type: "NUMBER", value, children: null });
export const operator = (value: string): FormulaBlock => ({ type: "OPERATOR", value, children: null });
export const variable = (value: string): FormulaBlock => ({ type: "VARIABLE", value, children: null });
export const group = (...children: FormulaBlock[]): FormulaBlock => ({ type: "GROUP", value: null, children });
export const sum = (...children: FormulaBlock[]): FormulaBlock => ({ type: "SUM", value: null, children });

/** The formula the platform starts with: 10 + 80 × (Σ(w × avg / 100) / Σ(w)). */
export const SEEDED: FormulaBlock[] = [
  number("10"), operator("+"), number("80"), operator("*"),
  group(
    sum(variable("w"), operator("*"), variable("avg"), operator("/"), number("100")),
    operator("/"),
    sum(variable("w")),
  ),
];

export const formulaVersion = (
  versionNo: number,
  status: SkillFormulaStatus,
  more: Partial<SkillFormulaVersionResponse> = {},
): SkillFormulaVersionResponse => ({
  publicId: `id-${versionNo}`,
  versionNo,
  name: `Scale ${versionNo}`,
  status,
  blocks: SEEDED,
  expression: "10 + 80 * (SUM(w * avg / 100) / SUM(w))",
  rounding: "HALF_UP",
  scaleMin: 10,
  scaleMax: 90,
  lockVersion: 0,
  authorUserPublicId: null,
  authorName: null,
  updatedByUserPublicId: null,
  updatedByName: null,
  approverUserPublicId: null,
  approverName: null,
  submittedAt: null,
  decidedAt: null,
  activatedAt: null,
  retiredAt: null,
  createdAt: null,
  updatedAt: null,
  ...more,
});
