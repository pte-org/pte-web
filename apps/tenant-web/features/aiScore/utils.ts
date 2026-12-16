/** "ORAL_FLUENCY" → "Oral fluency". */
export function formatCriterion(name: string): string {
  const spaced = name.replaceAll("_", " ").toLowerCase();
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}


