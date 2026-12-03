/** The id of a scoring prompt's level-description section (pte-api ScoringPromptConstants.SECTION_LEVELS_ID). */
export const LEVELS_SECTION_ID = "levels";

/** A practice feedback prompt is keyed by its task type behind this prefix (pte-api PRACTICE_FEEDBACK_KEY_PREFIX). */
const PRACTICE_FEEDBACK_PREFIX = "PRACTICE_FEEDBACK_";

const LEVEL_LINE = /^- (\d+): (.*)$/;

export interface PromptLevel {
  level: number;
  text: string;
}

export interface PromptLevelGroup {
  /** The trait the levels describe, as the prompt names it. */
  label: string;
  levels: PromptLevel[];
}

/** The task type a scoring prompt is for: its key, without the practice-feedback prefix. */
export function scoringPromptTaskType(promptKey: string): string {
  return promptKey.startsWith(PRACTICE_FEEDBACK_PREFIX) ? promptKey.slice(PRACTICE_FEEDBACK_PREFIX.length) : promptKey;
}

/** A level-description section read back: the instructions around the levels, then each trait's levels. */
export interface PromptLevelSection {
  paragraphs: string[];
  groups: PromptLevelGroup[];
}

/**
 * Reads a level-description section as the AI receives it. Its blocks are separated by a blank line: a block with
 * bullets is a trait (its name, then one "- N: text" line per level, shown highest first), a block without is an
 * instruction paragraph. Null when no trait is found or a bullet is not a level, so the text is shown as it is.
 */
export function parseLevelSection(text: string): PromptLevelSection | null {
  const paragraphs: string[] = [];
  const groups: PromptLevelGroup[] = [];
  for (const block of text.split(/\n\s*\n/)) {
    const lines = block.split("\n").map((line) => line.trim()).filter((line) => line !== "");
    if (lines.length === 0) continue;
    const bullets = lines.filter((line) => line.startsWith("- "));
    if (bullets.length === 0) {
      paragraphs.push(lines.join(" "));
      continue;
    }
    const [label, ...rest] = lines;
    if (label.startsWith("- ") || rest.length !== bullets.length) return null;
    const levels: PromptLevel[] = [];
    for (const line of rest) {
      const match = LEVEL_LINE.exec(line);
      if (!match) return null;
      levels.push({ level: Number(match[1]), text: match[2] });
    }
    groups.push({ label, levels: levels.sort((left, right) => right.level - left.level) });
  }
  return groups.length === 0 ? null : { paragraphs, groups };
}
