import type { ReactElement } from "react";
import { STAGE_LABELS } from "../../questiongeneration/liveConstants";
import type { LaneView } from "../../questiongeneration/replay/store";
import type { BatchMessages } from "../messages/en";

interface LaneReplayLineProps {
  state: LaneView;
  locale: "vi" | "en";
  messages: BatchMessages;
}

/** Where a lane's replay stands: its stage, and a mark when it waits for Continue (pause after each step). */
export const LaneReplayLine = ({ state, locale, messages }: LaneReplayLineProps): ReactElement => {
  const names = STAGE_LABELS[locale];
  const stage = names[state.stage as keyof typeof names] ?? state.stage;
  return (
    <span className="mt-1 flex flex-wrap items-center gap-1.5 text-xs">
      <span className="text-[var(--ink-secondary)]">{messages.laneStage.replace("{stage}", stage)}</span>
      {state.held && (
        <span className="rounded-full bg-[var(--cream-tint)] px-2 py-0.5 font-medium text-[var(--cream-action)]">
          {messages.laneWaiting}
        </span>
      )}
    </span>
  );
};
