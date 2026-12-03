/**
 * The Pearson PTE Academic Score Guide, served from vendor-web's own public folder so it opens without internet
 * (demos included). Page numbers are the PDF's own and match the ones the pte-api rubric catalog cites.
 */
export const SCORE_GUIDE_PDF_PATH = "/docs/pte-academic-score-guide.pdf";

export interface ScoreGuidePages {
  from: number;
  to: number;
}

const pages = (from: number, to = from): ScoreGuidePages => ({ from, to });
const READING_PAGE = pages(40);
const LISTENING_PAGE = pages(44);

const SCORE_GUIDE_PAGES: Record<string, ScoreGuidePages> = {
  READ_ALOUD: pages(15, 16),
  REPEAT_SENTENCE: pages(16, 17),
  DESCRIBE_IMAGE: pages(18, 20),
  RE_TELL_LECTURE: pages(21, 24),
  ANSWER_SHORT_QUESTION: pages(24),
  SUMMARIZE_GROUP_DISCUSSION: pages(25, 28),
  RESPOND_TO_A_SITUATION: pages(29, 31),
  SUMMARIZE_WRITTEN_TEXT: pages(32, 33),
  WRITE_ESSAY: pages(34, 39),
  SUMMARIZE_SPOKEN_TEXT: pages(41, 43),
  MC_READING_SINGLE: READING_PAGE,
  MC_READING_MULTIPLE: READING_PAGE,
  RE_ORDER_PARAGRAPHS: READING_PAGE,
  FILL_IN_THE_BLANKS_DRAG_AND_DROP: READING_PAGE,
  FILL_IN_THE_BLANKS_DROPDOWN: READING_PAGE,
  MC_LISTENING_SINGLE: LISTENING_PAGE,
  MC_LISTENING_MULTIPLE: LISTENING_PAGE,
  HIGHLIGHT_CORRECT_SUMMARY: LISTENING_PAGE,
  SELECT_MISSING_WORD: LISTENING_PAGE,
  FILL_IN_THE_BLANKS_TYPE_IN: LISTENING_PAGE,
  HIGHLIGHT_INCORRECT_WORDS: LISTENING_PAGE,
  WRITE_FROM_DICTATION: LISTENING_PAGE,
};

/** Where the Score Guide describes a task type's scoring; null for a task type it does not cover. */
export function scoreGuidePages(taskType: string): ScoreGuidePages | null {
  return SCORE_GUIDE_PAGES[taskType.toUpperCase()] ?? null;
}

/** The PDF opened at the given page (the browser's PDF viewer reads the `#page=` fragment). */
export function scoreGuideHref(page?: number): string {
  return page === undefined ? SCORE_GUIDE_PDF_PATH : `${SCORE_GUIDE_PDF_PATH}#page=${page}`;
}

/** "15" or "15–16", for a page label. */
export function formatScoreGuidePages(range: ScoreGuidePages): string {
  return range.from === range.to ? String(range.from) : `${range.from}–${range.to}`;
}
