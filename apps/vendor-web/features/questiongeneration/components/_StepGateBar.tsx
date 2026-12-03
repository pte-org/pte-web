import type { ReactElement, ReactNode } from "react";
import { Button, Checkbox } from "@pte/ui";
import { ASSEMBLY_TEXT } from "../assemblyConstants";
import { GATE_STEP_NAMES, GATE_STEPS } from "../gateConstants";
import type { LiveText } from "../liveConstants";

interface StepGateBarProps {
  enabled: boolean;
  onToggle: (enabled: boolean) => void;
  /** The screen waits after this step (a rank of GATE_STEPS); null while it is still playing. */
  heldRank: number | null;
  onContinue: () => void;
  locale: "vi" | "en";
  text: LiveText;
  /** Other replay controls shown beside the switch (the typing pace). */
  extra?: ReactNode;
  /** Whether the question has a media box; without one its last stage is named as the exam screen being put together. */
  mediaShown?: boolean;
}

/** The switch that stops the replay after each step, and the button that moves it on. */
export const StepGateBar = ({
  enabled,
  onToggle,
  heldRank,
  onContinue,
  locale,
  text,
  extra,
  mediaShown = true,
}: StepGateBarProps): ReactElement => {
  const step = heldRank === null ? null : GATE_STEPS[heldRank];
  const stepName = step === "RENDERING_MEDIA" && !mediaShown
    ? ASSEMBLY_TEXT[locale].stepAssemble
    : step ? GATE_STEP_NAMES[locale][step] : "";
  const [before, after] = text.stepDone.split("{step}");
  return (
    <div
      className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-4 py-2.5 transition-colors ${
        step
          ? "border-[var(--cream-action)] bg-[var(--cream-tint)]"
          : "border-[var(--sky-tint)] bg-[var(--sky-tint)]"
      }`}
    >
      <div className="flex flex-wrap items-center gap-4">
        <Checkbox
          id="generation-pause-each-step"
          label={text.pauseEachStep}
          checked={enabled}
          onChange={(event) => onToggle(event.target.checked)}
        />
        {extra}
      </div>
      {step && (
        <div className="flex items-center gap-3" role="status">
          <span className="flex items-center gap-2 text-sm text-[var(--ink-primary)]">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--cream-action)]" aria-hidden="true" />
            <span>
              {before}
              <strong className="font-semibold text-[var(--cream-action)]">{stepName}</strong>
              {after}
            </span>
          </span>
          <Button size="sm" onClick={onContinue}>
            {text.continueStep}
          </Button>
        </div>
      )}
    </div>
  );
};
