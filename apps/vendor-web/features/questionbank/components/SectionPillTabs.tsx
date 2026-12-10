"use client";

import type { KeyboardEvent, ReactElement } from "react";
import {
  AllSectionsIcon,
  BookOpenIcon,
  HeadphoneIcon,
  MicIcon,
  PencilIcon,
  cn,
} from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import {
  EXAM_TEMPLATE_SECTIONS,
  SCORE_TEMPLATE_ALL_TAB,
  SCORE_TEMPLATE_SECTION_LABELS,
} from "@/features/scoretemplate/constants";

type SkillIcon = typeof MicIcon;

interface SectionStyle {
  icon: SkillIcon;
  iconBg: string;
}

const ALL_STYLE: SectionStyle = {
  icon: AllSectionsIcon,
  iconBg: "bg-[var(--surface-subtle)] text-[var(--ink-secondary)]",
};

const SECTION_STYLES: Record<(typeof EXAM_TEMPLATE_SECTIONS)[number], SectionStyle> = {
  SPEAKING: { icon: MicIcon, iconBg: "bg-[var(--sky-tint)] text-[var(--sky-action)]" },
  WRITING: { icon: PencilIcon, iconBg: "bg-[var(--mint-tint)] text-[var(--mint-action)]" },
  READING: { icon: BookOpenIcon, iconBg: "bg-[var(--cream-tint)] text-[var(--cream-action)]" },
  LISTENING: { icon: HeadphoneIcon, iconBg: "bg-[var(--blush-tint)] text-[var(--blush-action)]" },
};

export interface SectionPillTabsProps {
  /** `SCORE_TEMPLATE_ALL_TAB` or one of the exam sections. */
  value: string;
  onChange: (section: string) => void;
  /** Number shown on each pill, keyed by `SCORE_TEMPLATE_ALL_TAB` and the section names. */
  counts: Record<string, number>;
}

/** "All sections" plus one icon pill per exam section with its count; shared by the question list and editor. */
export const SectionPillTabs = ({ value, onChange, counts }: SectionPillTabsProps): ReactElement => {
  const allSectionsLabel = useAdminCopy("All sections");
  const sectionLabels = useAdminCopy(SCORE_TEMPLATE_SECTION_LABELS);

  const items = [
    { id: SCORE_TEMPLATE_ALL_TAB, label: allSectionsLabel, subLabel: undefined, ...ALL_STYLE },
    ...EXAM_TEMPLATE_SECTIONS.map((section) => ({
      id: section as string,
      label: sectionLabels[section],
      subLabel: SCORE_TEMPLATE_SECTION_LABELS[section],
      ...SECTION_STYLES[section],
    })),
  ];

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number): void => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = items[(index + step + items.length) % items.length];
    onChange(next.id);
    document.getElementById(`section-tab-${next.id}`)?.focus();
  };

  return (
    <div role="tablist" aria-label={allSectionsLabel} className="flex flex-wrap items-center gap-2 pt-1 pb-0.5">
      {items.map((item, index) => {
        const isSelected = item.id === value;
        return (
          <button
            key={item.id}
            id={`section-tab-${item.id}`}
            type="button"
            role="tab"
            aria-selected={isSelected}
            tabIndex={isSelected ? 0 : -1}
            onClick={() => onChange(item.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={cn(
              "group inline-flex items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)]/35",
              isSelected
                ? "border border-blue-200 bg-blue-50/90 text-blue-700 shadow-2xs dark:border-blue-800/80 dark:bg-blue-950/40 dark:text-blue-300 font-semibold"
                : "border border-[var(--shell-border)] bg-[var(--surface-card)] text-[var(--ink-secondary)] hover:bg-[var(--surface-subtle)] hover:text-[var(--ink-primary)] shadow-2xs",
            )}
          >
            <span
              className={cn(
                "inline-flex h-7 w-7 items-center justify-center rounded-lg transition-colors",
                isSelected ? "bg-blue-100 text-blue-700 dark:bg-blue-900/60 dark:text-blue-300" : item.iconBg,
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
            </span>
            <span className="flex items-baseline gap-1">
              <span>{item.label}</span>
              {item.subLabel && item.label !== item.subLabel && (
                <span
                  className={cn(
                    "text-xs font-normal",
                    isSelected ? "text-blue-600/75 dark:text-blue-400/80" : "text-gray-400 dark:text-gray-500",
                  )}
                >
                  ({item.subLabel})
                </span>
              )}
            </span>
            <span
              className={cn(
                "inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold tabular-nums transition-colors",
                isSelected
                  ? "bg-blue-200/70 text-blue-800 dark:bg-blue-900/80 dark:text-blue-200"
                  : "bg-[var(--surface-subtle)] text-[var(--ink-secondary)] group-hover:bg-gray-200/80 dark:group-hover:bg-gray-700",
              )}
            >
              {counts[item.id] ?? 0}
            </span>
          </button>
        );
      })}
    </div>
  );
};
