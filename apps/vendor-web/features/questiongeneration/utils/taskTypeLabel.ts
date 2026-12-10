const ACRONYMS: Readonly<Record<string, string>> = { MC: "MC" };
const SMALL_WORDS: Readonly<Record<string, string>> = { IN: "in", THE: "the", OF: "of", TO: "to", AND: "&" };

const labelWord = (word: string, index: number): string => {
  const upper = word.toUpperCase();
  if (ACRONYMS[upper]) return ACRONYMS[upper];
  // A small word opens the name capitalised ("In ...") but stays lowercase inside it.
  if (SMALL_WORDS[upper] && index > 0) return SMALL_WORDS[upper];
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
};

/**
 * READ_ALOUD -> "Read Aloud", FILL_IN_THE_BLANKS_DRAG_AND_DROP -> "Fill in the Blanks Drag & Drop": task types arrive
 * as codes; the popup shows readable names, with acronyms upper-case and small words lower-case.
 */
export const taskTypeLabel = (code: string): string =>
  code.split("_").map(labelWord).join(" ");
