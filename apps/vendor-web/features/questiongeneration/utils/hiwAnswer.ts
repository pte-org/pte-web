const WHITESPACE = /\s+/;
const ARROW = " → ";

/**
 * The answer of a Highlight Incorrect Words question as a reader wants it: each changed word of the shown text with
 * the word the speaker said, one per line. Found as the server finds it (HiwWordDiff): the two texts are compared word
 * by word, case aside. While the shown text is still being typed only the words typed so far are compared.
 */
export function hiwAnswer(transcript: string, displayedText: string): string {
  const said = transcript.trim().split(WHITESPACE);
  const shown = displayedText.trim().split(WHITESPACE);
  if (said.length === 0 || shown.length === 0 || shown[0] === "") return "";
  return shown
    .slice(0, said.length)
    .flatMap((word, index) => (word.toLowerCase() === said[index].toLowerCase() ? [] : [`${word}${ARROW}${said[index]}`]))
    .join("\n");
}
