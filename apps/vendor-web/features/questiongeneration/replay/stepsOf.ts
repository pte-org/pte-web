import type { LaneStatus } from "../liveConstants";
import type { FrameContext, Playhead, StepId, StepView } from "./frameTypes";
import type { ItemScript, ScriptStep } from "./scriptTypes";

const WITH_ROUND: readonly StepId[] = ["write", "validate", "review"];

const idOfStep = (step: ScriptStep): StepId => {
  switch (step.kind) {
    case "previousRounds":
    case "prompt":
      return "prompt";
    case "write":
      return "write";
    case "check":
      return "validate";
    case "review":
      return "review";
    case "media":
      return "media";
    case "assemble":
      return "assemble";
    case "outcome":
      return "save";
  }
};

/**
 * The steps of the step bar for this moment of the replay, derived only from the step the playhead is on. A question
 * whose run was stopped (its batch paused) has no step running: the one it stopped at waits like the ones after it.
 * A replay held at the end of a stage (pause after each step) has finished that stage, so it reads as done.
 */
export function stepsOf(
  item: ItemScript,
  playhead: Playhead,
  context: FrameContext,
  halted = false,
  held = false,
): StepView[] {
  const ids: StepId[] = [
    "prompt",
    "write",
    "validate",
    "review",
    ...(context.needsMedia ? (["media"] as const) : []),
    "assemble",
    "save",
  ];
  const current = item.steps[playhead.step];
  const outcome = current?.kind === "outcome" ? current.outcome : null;
  // A question that stopped marks the step it stopped at, not the save step.
  const stopped = outcome === "FAILED" || outcome === "CANCELLED";
  const previous = stopped ? item.steps[playhead.step - 1] : undefined;
  // A question without audio or a picture has no media box: a media stage the server still reports is part of putting
  // the exam screen together, so it must not fall off the bar (every box read "waiting" for that moment).
  const boxOf = (step: ScriptStep): StepId => {
    const id = idOfStep(step);
    return id === "media" && !ids.includes(id) ? "assemble" : id;
  };
  const at = current === undefined ? -1 : ids.indexOf(stopped && previous ? boxOf(previous) : boxOf(current));
  const round = current && current.kind !== "assemble" && current.kind !== "outcome" ? current.round : item.round;
  return ids.map((id, position): StepView => {
    let status: LaneStatus = "waiting";
    if (at >= 0 && position < at) status = "done";
    else if (position === at) {
      status = stopped ? (outcome === "FAILED" ? "failed" : "waiting") : halted ? "waiting" : held ? "done" : "active";
    }
    if (id === "save" && (outcome === "SAVED" || outcome === "READY")) status = "done";
    if (id === "assemble" && !stopped && outcome !== null) status = "done";
    return {
      id,
      status,
      round: WITH_ROUND.includes(id) && round > 0 ? round : null,
      flagged: id === "review" && round > 1,
    };
  });
}
