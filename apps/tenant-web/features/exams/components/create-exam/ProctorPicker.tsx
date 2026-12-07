import type { ReactElement } from "react";
import { Input, useLocale } from "@pte/ui";
import type { BusyMember, UserResponse } from "@pte/api-client";
import { CREATE_EXAM_WIZARD_TEXT } from "../../constants";
import type { ProctorSelection } from "../../types";
import { describeBusy } from "../../utils/busyMembers";
import { fillTemplate } from "../../utils/fillTemplate";

type WizardText = typeof CREATE_EXAM_WIZARD_TEXT;

export interface ProctorPickerProps {
  wizardText: WizardText;
  search: string;
  candidates: readonly UserResponse[];
  selection: readonly ProctorSelection[];
  loading: boolean;
  /** Proctors another exam takes during this window: listed but not pickable, with the reason. */
  busyProctors?: ReadonlyMap<string, BusyMember>;
  onSearchChange: (search: string) => void;
  toggleProctor: (proctorPublicId: string) => void;
  clearProctors: () => void;
}

/** Active proctor accounts with a checkbox each; all picked proctors hold the same PROCTOR role. */
export function ProctorPicker({
  wizardText,
  search,
  candidates,
  selection,
  loading,
  busyProctors,
  onSearchChange,
  toggleProctor,
  clearProctors,
}: ProctorPickerProps): ReactElement {
  const { locale } = useLocale();
  const pickedIds = new Set(selection.map((entry) => entry.proctorPublicId));

  return (
    <div className="rounded-xl border border-[var(--shell-border)] bg-[var(--surface-subtle)] p-5">
      <div className="mb-1 text-sm font-semibold text-[var(--ink-primary)]">
        {wizardText.PROCTORS_TITLE}
      </div>
      <p className="mb-3 text-xs text-[var(--ink-secondary)]">{wizardText.PROCTORS_HINT}</p>
      <Input
        label={wizardText.PROCTOR_SEARCH_LABEL}
        placeholder={wizardText.PROCTOR_SEARCH_PLACEHOLDER}
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
      />

      <div className="mt-3 overflow-hidden rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)]">
        <div className="max-h-72 overflow-y-auto">
          {loading ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
              {wizardText.PROCTOR_LOADING}
            </p>
          ) : candidates.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-[var(--ink-muted)]">
              {wizardText.PROCTOR_EMPTY}
            </p>
          ) : (
            <ul className="divide-y divide-[var(--shell-border)]">
              {candidates.map((proctor) => {
                const busy = busyProctors?.get(proctor.publicId);
                const picked = pickedIds.has(proctor.publicId);
                const locked = Boolean(busy) && !picked;
                return (
                  <li
                    key={proctor.publicId}
                    className={
                      locked
                        ? "flex items-center gap-3 px-3 py-2.5 opacity-60"
                        : "flex items-center gap-3 px-3 py-2.5 hover:bg-[var(--surface-subtle)]"
                    }
                  >
                    <label
                      className={`flex min-w-0 flex-1 items-start gap-3 ${locked ? "cursor-not-allowed" : "cursor-pointer"}`}
                    >
                      <input
                        type="checkbox"
                        checked={picked}
                        disabled={locked}
                        onChange={() => toggleProctor(proctor.publicId)}
                        aria-label={`${wizardText.SELECT_PROCTOR}: ${proctor.fullName}`}
                        className="mt-1 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-[var(--ink-primary)]">
                          {proctor.fullName}
                        </span>
                        <span className="block truncate text-xs text-[var(--ink-muted)]">
                          {proctor.email}
                        </span>
                        {busy && (
                          <span className="block truncate text-xs font-medium text-[var(--blush-action)]">
                            {fillTemplate(wizardText.BUSY_REASON, { exam: describeBusy(busy, locale) })}
                          </span>
                        )}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between gap-3 text-sm">
        <span className="text-[var(--ink-primary)]">
          {selection.length === 0
            ? wizardText.NO_PROCTORS
            : fillTemplate(wizardText.PROCTORS_SELECTED_TOTAL, { count: selection.length })}
        </span>
        {selection.length > 0 && (
          <button
            type="button"
            onClick={clearProctors}
            className="text-[var(--blush-action)] hover:underline"
          >
            {wizardText.CLEAR_SELECTION}
          </button>
        )}
      </div>
    </div>
  );
}
