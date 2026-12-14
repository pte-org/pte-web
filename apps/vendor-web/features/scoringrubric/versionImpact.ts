import type { RubricDiffResponse } from "@pte/api-client";
import type { RubricEditText } from "./versionTypes";

type Change = RubricDiffResponse["changes"][number];

export interface DescribedChange {
  taskType: string | null;
  what: string;
  before: string;
  after: string;
}

const CHANGE_PATH = /^taskTypes\.([A-Z0-9_]+)\.(traitWeights|traitScales|gateEnabled)\.([A-Z0-9_]+)$/;
const FORM_BAND_PATH = /^taskTypes\.([A-Z0-9_]+)\.formBands\[(\d+)]\.(\w+)$/;
const TASK_TYPE_PATH = /^taskTypes\.([A-Z0-9_]+)\./;

const unquote = (value: string | null): string => (value === null ? "—" : value.replace(/^"|"$/g, ""));

/** A diff line in words: which task type, which trait, what kind of setting, and the two values. */
export function describeChange(
  change: Change,
  traitNames: ReadonlyMap<string, string>,
  text: RubricEditText,
): DescribedChange {
  const setting = CHANGE_PATH.exec(change.path);
  if (setting) {
    const [, taskType, kind, trait] = setting;
    const name = traitNames.get(`${taskType}.${trait}`) ?? trait;
    const label = kind === "traitWeights" ? text.changeWeight : kind === "traitScales" ? text.changeScale : text.changeGate;
    const show = (value: string | null): string =>
      kind === "gateEnabled" ? (value === "true" ? text.on : value === "false" ? text.off : "—") : unquote(value);
    return { taskType, what: `${name} · ${label}`, before: show(change.beforeValue), after: show(change.afterValue) };
  }
  const band = FORM_BAND_PATH.exec(change.path);
  if (band) {
    return {
      taskType: band[1],
      what: `${text.changeForm} #${Number(band[2]) + 1} · ${band[3]}`,
      before: unquote(change.beforeValue),
      after: unquote(change.afterValue),
    };
  }
  return {
    taskType: TASK_TYPE_PATH.exec(change.path)?.[1] ?? null,
    what: change.path,
    before: unquote(change.beforeValue),
    after: unquote(change.afterValue),
  };
}
