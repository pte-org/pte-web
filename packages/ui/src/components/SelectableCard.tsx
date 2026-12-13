import type { KeyboardEvent, ReactElement, ReactNode } from "react";
import { traitTone } from "../utils/traitTone";

export interface SelectableCardProps {
  /** Picks the card's accent colour; the same index keeps the same colour on every screen. */
  toneIndex: number;
  /** Short symbol shown in the tinted tile at the start of the header. */
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  /** Badges under the title. */
  badges?: ReactNode;
  /** Undefined makes the card plain (not pickable). */
  selected?: boolean;
  onSelect?: () => void;
  children?: ReactNode;
}

const SELECT_KEYS = new Set(["Enter", " "]);

/**
 * A card with a tinted icon tile, title and subtitle, a divider, then its body. A pickable card shows a round mark
 * (a tick when picked) and, when picked, takes its accent's border and wash. A click anywhere on it picks it.
 */
export const SelectableCard = ({ toneIndex, icon, title, subtitle, badges, selected, onSelect, children }: SelectableCardProps): ReactElement => {
  const tone = traitTone(toneIndex);
  const pickable = onSelect !== undefined;
  const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.target !== event.currentTarget || !SELECT_KEYS.has(event.key)) return;
    event.preventDefault();
    onSelect?.();
  };
  return (
    <article
      role={pickable ? "button" : undefined}
      tabIndex={pickable ? 0 : undefined}
      aria-pressed={pickable ? Boolean(selected) : undefined}
      onClick={onSelect}
      onKeyDown={pickable ? onKeyDown : undefined}
      className={`space-y-3 rounded-xl border p-4 transition-colors ${
        selected ? tone.selected : "border-[var(--shell-border)] bg-[var(--surface-card)]"
      } ${pickable ? "cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action)]" : ""} ${
        pickable && !selected ? "hover:border-[var(--ink-muted)]" : ""
      }`}
    >
      <header className="flex items-start gap-3 border-b border-[var(--shell-border)] pb-3">
        <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-lg ${tone.soft}`} aria-hidden="true">
          {icon}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-base font-semibold text-[var(--ink-primary)]">{title}</h3>
          {subtitle && <p className="font-mono text-xs text-[var(--ink-muted)]">{subtitle}</p>}
          {badges && <div className="mt-1 flex flex-wrap gap-1 [&>*]:max-w-full [&>*]:whitespace-normal">{badges}</div>}
        </div>
        {pickable && (
          <span aria-hidden="true" className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-xs ${
            selected ? `${tone.dot} text-white` : "bg-[var(--shell-border)]"}`}>
            {selected ? "✓" : ""}
          </span>
        )}
      </header>
      {children}
    </article>
  );
};
