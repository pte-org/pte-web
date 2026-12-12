"use client";

import { useState, type MouseEvent, type ReactElement, type ReactNode } from "react";
import { DisclosureChevron } from "@pte/ui";
import type { DocumentSection } from "../promptText";

/** Sections with more lines than this start folded, so a long prompt reads as a list of headings first. */
export const LONG_SECTION_LINES = 6;

/** Whether a section is long enough to fold: lines of text plus one line per output field. */
export const isLongSection = (section: DocumentSection): boolean =>
  section.text.split("\n").length + (section.fields?.length ?? 0) > LONG_SECTION_LINES;

interface SectionFoldProps {
  long: boolean;
  label: string;
  header: ReactNode;
  children: ReactNode;
}

/** Clicks on these, inside a header, edit the section rather than fold it. */
const CONTROLS = "input, textarea, select, a, button";

/**
 * A section header with the common chevron; every section starts open and a long one can be folded. A click anywhere
 * on the header of a long section folds or opens it, as on the history tab; the chevron button keeps it reachable by
 * keyboard, and the header's own fields (a section title being edited) keep their clicks.
 */
export const SectionFold = ({ long, label, header, children }: SectionFoldProps): ReactElement => {
  // Every section starts open so its text is in view; a long one can still be folded by hand.
  const [open, setOpen] = useState(true);
  const toggleFromHeader = (event: MouseEvent<HTMLDivElement>): void => {
    if (event.target instanceof Element && event.target.closest(CONTROLS)) return;
    setOpen((value) => !value);
  };
  return (
    <div className="min-w-0 space-y-2">
      <div className={`flex items-center gap-2 ${long ? "cursor-pointer" : ""}`} onClick={long ? toggleFromHeader : undefined}>
        <div className="flex min-w-0 flex-1 items-center gap-2">{header}</div>
        {long && (
          <button type="button" aria-expanded={open} aria-label={label} onClick={() => setOpen((value) => !value)}>
            <DisclosureChevron expanded={open} />
          </button>
        )}
      </div>
      {open && children}
    </div>
  );
};
