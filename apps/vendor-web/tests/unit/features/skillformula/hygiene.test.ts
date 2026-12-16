import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { SKILL_FORMULA_EN } from "../../../../features/skillformula/messages/en";
import { SKILL_FORMULA_VI } from "../../../../features/skillformula/messages/vi";

const FEATURE_ROOT = fileURLToPath(new URL("../../../../features/skillformula", import.meta.url));
const VENDOR_ROOT = join(FEATURE_ROOT, "..", "..");
const ROUTE_ROOT = join(VENDOR_ROOT, "app", "(dashboard)", "admin", "scoring-rubric", "skill-formula", "[publicId]");

const walk = (directory: string): string[] =>
  readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? walk(path) : [path];
  });

const name = (path: string): string => relative(VENDOR_ROOT, path).split(sep).join("/");
const BUILDER_ROOT = join(FEATURE_ROOT, "..", "formulaBuilder");
const SOURCES = [...walk(FEATURE_ROOT), ...walk(BUILDER_ROOT)].filter((path) => /\.tsx?$/.test(path));

describe("vendor skill formula hygiene", () => {
  it("has loading and error states on both dynamic routes", () => {
    for (const route of [ROUTE_ROOT, join(ROUTE_ROOT, "edit")]) {
      for (const file of ["page.tsx", "loading.tsx", "error.tsx"]) {
        expect(existsSync(join(route, file)), name(join(route, file))).toBe(true);
      }
    }
  });

  it("uses no inline style, raw colour, any or ts-ignore, and stays within 300 lines", () => {
    expect(SOURCES.length).toBeGreaterThanOrEqual(20);
    for (const path of SOURCES) {
      const source = readFileSync(path, "utf8");
      expect(source, name(path)).not.toMatch(/\bstyle\s*=/);
      expect(source, name(path)).not.toMatch(/#[0-9a-fA-F]{6}\b/);
      expect(source, name(path)).not.toMatch(/:\s*any\b|\bas any\b|<any>|@ts-ignore/);
      expect(source.split("\n").length, name(path)).toBeLessThanOrEqual(300);
    }
  });

  it("has the same message keys and placeholders in en and vi, none of them empty", () => {
    expect(Object.keys(SKILL_FORMULA_VI).sort()).toEqual(Object.keys(SKILL_FORMULA_EN).sort());
    const placeholders = (value: string): string[] => (value.match(/\{\w+\}/g) ?? []).sort();
    for (const [key, value] of Object.entries(SKILL_FORMULA_VI)) {
      expect(value.trim(), key).not.toBe("");
      expect(placeholders(value), key).toEqual(placeholders(SKILL_FORMULA_EN[key as keyof typeof SKILL_FORMULA_EN]));
    }
  });
});
