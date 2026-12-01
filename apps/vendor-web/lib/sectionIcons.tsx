import type { ReactElement } from "react";
import { BookOpenIcon, HeadphoneIcon, MicIcon, PencilIcon } from "@pte/ui";

/** Each exam section's icon and the colour the section has on every other screen (see `sectionTone`). */
const SECTION_ICONS: Record<string, { Icon: typeof MicIcon; color: string }> = {
  SPEAKING: { Icon: MicIcon, color: "text-[var(--sky-action)]" },
  WRITING: { Icon: PencilIcon, color: "text-[var(--mint-action)]" },
  READING: { Icon: BookOpenIcon, color: "text-[var(--cream-action)]" },
  LISTENING: { Icon: HeadphoneIcon, color: "text-[var(--blush-action)]" },
};

/**
 * A section's tinted surface and the border in its colour, for a panel that groups one section's content; class names
 * are written out in full so Tailwind can see them.
 */
const SECTION_SURFACES: Record<string, string> = {
  SPEAKING: "border-[var(--sky-action)]/20 bg-[var(--sky-tint)]",
  WRITING: "border-[var(--mint-action)]/20 bg-[var(--mint-tint)]",
  READING: "border-[var(--cream-action)]/20 bg-[var(--cream-tint)]",
  LISTENING: "border-[var(--blush-action)]/20 bg-[var(--blush-tint)]",
};

const NEUTRAL_SURFACE = "border-[var(--shell-border)] bg-[var(--surface-card)]";

/** The tinted surface of a section's panel; the plain card surface for anything else. */
export const sectionSurface = (section: string | null | undefined): string =>
  SECTION_SURFACES[(section ?? "").toUpperCase()] ?? NEUTRAL_SURFACE;

/** The icon of an exam section at the given size; none for anything else. */
export const sectionIcon = (section: string | null | undefined, size = "h-4 w-4"): ReactElement | undefined => {
  const entry = SECTION_ICONS[(section ?? "").toUpperCase()];
  return entry ? <entry.Icon className={`${size} ${entry.color}`} /> : undefined;
};
