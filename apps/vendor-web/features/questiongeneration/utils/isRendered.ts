/**
 * Whether an element takes up room on the screen. A replay kept mounted but hidden (a finished job showing its
 * results instead) still runs, and its elements then measure as an empty box at the top left of the window, so the
 * cursor and the flying field drawn on the body must not follow them there.
 */
export function isRendered(element: Element | null | undefined): element is Element {
  return element != null && element.getClientRects().length > 0;
}
