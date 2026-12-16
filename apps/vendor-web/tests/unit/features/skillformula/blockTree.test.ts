import { describe, expect, it } from "vitest";
import { dropProblem, isValidNumber } from "../../../../features/formulaBuilder/blockRules";
import {
  blockAtPath, countBlocks, createBlock, insertBlock, locate, moveBlock, removeBlock, setBlockValue, toApiBlocks,
  toEditorBlocks,
} from "../../../../features/formulaBuilder/blockTree";
import type { EditorBlock } from "../../../../features/formulaBuilder/types";
import { group, number, operator, SEEDED, sum, variable } from "./fixtures";

const seeded = (): EditorBlock[] => toEditorBlocks(SEEDED);
/** The block at a path, which the test knows is there. */
const at = (blocks: EditorBlock[], path: string): EditorBlock => {
  const found = blockAtPath(blocks, path);
  if (!found) throw new Error(`no block at ${path}`);
  return found;
};
const values = (blocks: readonly EditorBlock[]): (string | null)[] => blocks.map((block) => block.value ?? block.type);

describe("formula block tree", () => {
  it("round trips the API blocks and gives every block its own id", () => {
    const blocks = seeded();

    expect(toApiBlocks(blocks)).toEqual(SEEDED);
    expect(new Set([at(blocks, "0").id, at(blocks, "4.0.0").id, at(blocks, "4.2.0").id]).size).toBe(3);
    expect(countBlocks(blocks)).toBe(14);
  });

  it("finds a block by the server's error path", () => {
    expect(at(seeded(), "4.0.2").value).toBe("avg");
    expect(blockAtPath(seeded(), "")).toBeNull();
    expect(blockAtPath(seeded(), "9.1")).toBeNull();
  });

  it("inserts and removes inside a container", () => {
    const blocks = seeded();
    const sumBlock = at(blocks, "4.2");
    const grown = insertBlock(blocks, { containerId: sumBlock.id, index: 1 }, createBlock({ type: "OPERATOR", value: "+" }));

    expect(values(at(grown, "4.2").children ?? [])).toEqual(["w", "+"]);
    expect(values(at(removeBlock(grown, at(grown, "4.2.1").id), "4.2").children ?? [])).toEqual(["w"]);
    expect(toApiBlocks(blocks)).toEqual(SEEDED);
  });

  it("moves within a level counting positions before the move", () => {
    const blocks = seeded();

    const moved = moveBlock(blocks, at(blocks, "0").id, { containerId: null, index: 3 });

    expect(values(moved).slice(0, 4)).toEqual(["+", "80", "10", "*"]);
  });

  it("moves a block into another container and keeps its id", () => {
    const blocks = seeded();
    const hundred = at(blocks, "4.0.4");

    const moved = moveBlock(blocks, hundred.id, { containerId: at(blocks, "4").id, index: 0 });

    expect(at(moved, "4.0").id).toBe(hundred.id);
    expect(locate(moved, hundred.id)?.ancestors).toHaveLength(1);
  });

  it("changes a number", () => {
    const blocks = seeded();

    expect(at(setBlockValue(blocks, at(blocks, "0").id, "20"), "0").value).toBe("20");
  });
});

describe("drop rules", () => {
  const added = (type: EditorBlock["type"], value: string | null = null): EditorBlock => createBlock({ type, value });

  it("keeps w and avg inside Σ, also when a whole container moves", () => {
    const blocks = seeded();

    expect(dropProblem(blocks, added("VARIABLE", "w"), null)).toBe("FORMULA_VARIABLE_OUTSIDE_SUM");
    expect(dropProblem(blocks, added("VARIABLE", "w"), at(blocks, "4").id)).toBe("FORMULA_VARIABLE_OUTSIDE_SUM");
    expect(dropProblem(blocks, added("VARIABLE", "avg"), at(blocks, "4.0").id)).toBeNull();
    const inside = toEditorBlocks([sum(group(variable("w"))), operator("+"), number("1")]);
    expect(dropProblem(inside, at(inside, "0.0"), null)).toBe("FORMULA_VARIABLE_OUTSIDE_SUM");
    expect(dropProblem(inside, at(inside, "0"), null)).toBeNull();
  });

  it("refuses a Σ inside a Σ", () => {
    const blocks = seeded();

    expect(dropProblem(blocks, added("SUM"), at(blocks, "4.0").id)).toBe("FORMULA_NESTED_SUM");
    expect(dropProblem(blocks, at(blocks, "4.2"), at(blocks, "4.0").id)).toBe("FORMULA_NESTED_SUM");
    expect(dropProblem(blocks, added("SUM"), at(blocks, "4").id)).toBeNull();
  });

  it("refuses a block inside itself and containers more than four deep", () => {
    const blocks = toEditorBlocks([group(group(group(group(number("1")))))]);

    expect(dropProblem(blocks, at(blocks, "0"), at(blocks, "0.0").id)).toBe("DROP_INTO_ITSELF");
    expect(dropProblem(blocks, added("GROUP"), at(blocks, "0.0.0.0").id)).toBe("FORMULA_TOO_DEEP");
    expect(dropProblem(blocks, added("NUMBER", "2"), at(blocks, "0.0.0.0").id)).toBeNull();
  });

  it("stops at sixty blocks but still lets one be moved", () => {
    const blocks = toEditorBlocks(Array.from({ length: 60 }, () => number("1")));

    expect(dropProblem(blocks, added("NUMBER", "2"), null)).toBe("FORMULA_TOO_MANY_BLOCKS");
    expect(dropProblem(blocks, at(blocks, "3"), null)).toBeNull();
  });

  it("reads numbers as the server does", () => {
    for (const valid of ["0", "10", "0.5", "123456789012", "1.2500"]) expect(isValidNumber(valid), valid).toBe(true);
    for (const wrong of ["", "-1", "1e3", "1.", ".5", "1,5", "1234567890123", "0.00001"]) {
      expect(isValidNumber(wrong), wrong).toBe(false);
    }
  });
});
