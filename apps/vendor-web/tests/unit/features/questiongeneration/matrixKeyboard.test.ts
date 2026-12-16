import { describe, expect, it } from "vitest";
import { nextCellIndex } from "../../../../features/questiongeneration/utils/matrixKeyboard";

describe("nextCellIndex", () => {
  it("moves one row down for ArrowDown and Enter", () => {
    expect(nextCellIndex("ArrowDown", 2, 18, 6)).toBe(8);
    expect(nextCellIndex("Enter", 2, 18, 6)).toBe(8);
  });

  it("moves one row up for ArrowUp", () => {
    expect(nextCellIndex("ArrowUp", 8, 18, 6)).toBe(2);
  });

  it("stays put at the first and last row", () => {
    expect(nextCellIndex("ArrowUp", 2, 18, 6)).toBeNull();
    expect(nextCellIndex("ArrowDown", 14, 18, 6)).toBeNull();
  });

  it("ignores other keys", () => {
    expect(nextCellIndex("ArrowLeft", 2, 18, 6)).toBeNull();
  });
});
