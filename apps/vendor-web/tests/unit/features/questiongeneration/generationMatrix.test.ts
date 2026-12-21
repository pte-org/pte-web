import { describe, expect, it } from "vitest";
import {
  cellValue,
  changeDefaultCefr,
  fillEachTaskType,
  isFillEachActive,
  isFillEachLit,
  levelTotals,
  sectionTotals,
  setCell,
} from "../../../../features/questiongeneration/utils/generationMatrix";
import {
  newRow,
  selectionTotal,
  type GenerationSelection,
} from "../../../../features/questiongeneration/utils/generationSelection";

const selection = (...rows: GenerationSelection["rows"]): GenerationSelection => ({
  pool: "PRACTICE",
  defaultCefr: "B2",
  rows,
});
const READ_ALOUD = { taskType: "READ_ALOUD", section: "SPEAKING" };
const WRITE_ESSAY = { taskType: "WRITE_ESSAY", section: "WRITING" };

describe("generation matrix", () => {
  it("marks a table the author typed into after the mix spread it, and keeps the spread for rescaling", () => {
    const spread = { ...selection(newRow("READ_ALOUD", "SPEAKING", "B1", 2)), spreadByMix: true };
    const edited = setCell(spread, WRITE_ESSAY, "A1", 3);

    expect(edited.mixEdited).toBe(true);
    expect(edited.spreadByMix).toBe(true);
    expect(setCell(selection(), WRITE_ESSAY, "A1", 3).mixEdited).toBeUndefined();
  });

  it("drops the template-mix mark when every type is filled on the default level", () => {
    const spread = { ...selection(newRow("READ_ALOUD", "SPEAKING", "B1", 2)), spreadByMix: true };
    const result = fillEachTaskType(spread, [READ_ALOUD, WRITE_ESSAY], 2);

    expect(result.spreadByMix).toBe(false);
  });

  it("moves rows on the old default level to the new one and leaves the others", () => {
    const onDefault = newRow("READ_ALOUD", "SPEAKING", "B2", 4);
    const handPicked = newRow("REPEAT_SENTENCE", "SPEAKING", "C1", 2);
    const split = setCell(selection(), WRITE_ESSAY, "B1", 3).rows[0];

    const next = changeDefaultCefr(selection(onDefault, handPicked, split), "A2");

    expect(next.defaultCefr).toBe("A2");
    expect(cellValue(next.rows[0], "A2")).toBe(4);
    expect(cellValue(next.rows[0], "B2")).toBe(0);
    expect(next.rows[1]).toBe(handPicked);
    expect(next.rows[2]).toBe(split);
  });

  it("reads a single-level row only on its own level", () => {
    const row = newRow("READ_ALOUD", "SPEAKING", "B2", 4);
    expect(cellValue(row, "B2")).toBe(4);
    expect(cellValue(row, "C1")).toBe(0);
    expect(cellValue(undefined, "B2")).toBe(0);
  });

  it("adds a row on the first cell and splits it on the next", () => {
    const one = setCell(selection(), READ_ALOUD, "B1", 2);
    const two = setCell(one, READ_ALOUD, "C1", 3);
    expect(two.rows).toHaveLength(1);
    expect(cellValue(two.rows[0], "B1")).toBe(2);
    expect(cellValue(two.rows[0], "C1")).toBe(3);
  });

  it("removes a row once every cell is empty, and ignores invalid values", () => {
    const one = setCell(selection(), READ_ALOUD, "B1", 2);
    expect(setCell(one, READ_ALOUD, "B1", 0).rows).toEqual([]);
    expect(setCell(one, READ_ALOUD, "B1", Number.NaN).rows).toEqual([]);
  });

  it("fills each type at the default level and keeps own topics", () => {
    const kept = { ...newRow("READ_ALOUD", "SPEAKING", "A1", 9), topicText: "travel" };
    const result = fillEachTaskType(selection(kept), [READ_ALOUD, WRITE_ESSAY], 2);
    expect(result.rows.map((row) => [row.taskType, row.cefrLevel, row.count])).toEqual([
      ["READ_ALOUD", "B2", 2],
      ["WRITE_ESSAY", "B2", 2],
    ]);
    expect(result.rows[0]?.topicText).toBe("travel");
  });

  it("marks the shortcut active only while every type has exactly N questions", () => {
    const result = fillEachTaskType(selection(), [READ_ALOUD, WRITE_ESSAY], 3);
    expect(isFillEachActive(result, [READ_ALOUD, WRITE_ESSAY], 3)).toBe(true);
    expect(isFillEachActive(result, [READ_ALOUD, WRITE_ESSAY], 2)).toBe(false);
    expect(
      isFillEachActive(
        setCell(result, READ_ALOUD, "C1", 1),
        [READ_ALOUD, WRITE_ESSAY],
        3,
      ),
    ).toBe(false);
    expect(isFillEachActive(selection(), [], 3)).toBe(false);
  });

  it("treats a new number typed after a fill as a new fill, not as the click that takes it off", () => {
    const types = [READ_ALOUD, WRITE_ESSAY];
    const result = fillEachTaskType(selection(), types, 5);
    expect(isFillEachLit(result, result, types, 5)).toBe(true);
    expect(isFillEachLit(result, result, types, 6)).toBe(false);
    expect(isFillEachLit(result, result, types, 99)).toBe(false);
    expect(isFillEachLit(result, result, types, null)).toBe(false);
  });

  it("fills above 500 questions: a batch has no size cap, only the daily limit", () => {
    expect(selectionTotal(fillEachTaskType(selection(), [READ_ALOUD, WRITE_ESSAY], 99))).toBe(198);
  });

  it("totals per level and per skill", () => {
    const sel = setCell(
      setCell(selection(newRow("WRITE_ESSAY", "WRITING", "B2", 1)), READ_ALOUD, "B2", 2),
      READ_ALOUD,
      "C1",
      1,
    );
    expect(levelTotals(sel)).toMatchObject({ B2: 3, C1: 1, A1: 0 });
    expect(sectionTotals(sel)).toMatchObject({ SPEAKING: 3, WRITING: 1 });
  });
});
