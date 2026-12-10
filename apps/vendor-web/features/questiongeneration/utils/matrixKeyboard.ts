export const MATRIX_ARROW_KEYS = ["ArrowUp", "ArrowDown", "Enter"] as const;

/**
 * Spreadsheet-style move between the cells of the matrix, which are laid out row after row: up and down go to the
 * same level one row away, Enter goes down. Returns null when the key does not move (or there is no such cell), so the
 * caller leaves the key alone.
 */
export function nextCellIndex(key: string, index: number, count: number, columns: number): number | null {
  const step = key === "ArrowUp" ? -columns : key === "ArrowDown" || key === "Enter" ? columns : 0;
  const target = index + step;
  return step === 0 || target < 0 || target >= count ? null : target;
}
