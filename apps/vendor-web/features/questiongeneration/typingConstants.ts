/**
 * Typing paces of the live view, as multiples of one base pace, in characters a second. Time-based on purpose: a pace
 * per animation frame ran more than twice as fast on a 144 Hz screen as on a 60 Hz one.
 */
export const TYPING_SPEEDS = { x1: 20, x2: 40, x3: 60 } as const;
export type TypingSpeed = keyof typeof TYPING_SPEEDS;
export const TYPING_SPEED_ORDER: readonly TypingSpeed[] = ["x1", "x2", "x3"];
export const DEFAULT_TYPING_SPEED: TypingSpeed = "x2";
export const TYPING_SPEED_STORAGE_KEY = "pte.questionGeneration.typingSpeed";
/** "Pause after each step" is a viewing preference like the pace: kept in this browser, the same for every question. */
export const PAUSE_EACH_STEP_STORAGE_KEY = "pte.questionGeneration.pauseEachStep";
export const MS_PER_SECOND = 1000;

const TYPING_TEXT_EN = {
  typingSpeed: "Typing speed",
  x1: "1x",
  x2: "2x",
  x3: "3x",
};

export type TypingText = { [K in keyof typeof TYPING_TEXT_EN]: string };

export const TYPING_TEXT: { vi: TypingText; en: TypingText } = {
  en: TYPING_TEXT_EN,
  vi: {
    typingSpeed: "Tốc độ gõ",
    x1: "1x",
    x2: "2x",
    x3: "3x",
  },
};
