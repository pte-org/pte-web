import type { RubricDiffResponse } from "@pte/api-client";
import type { RubricEditText } from "./versionTypes";
import { variablesInWords } from "./itemFormula";
import { variableWording } from "./itemFormulaKit";
import { OBJECTIVE_DEFAULT_POLICY } from "./versionConstants";

type Change = RubricDiffResponse["changes"][number];

export interface DescribedChange {
  taskType: string | null;
  what: string;
  before: string;
  after: string;
}

const CHANGE_PATH = /^taskTypes\.([A-Z0-9_]+)\.(traitScales|gateEnabled)\.([A-Z0-9_]+)$/;
const FORM_BAND_PATH = /^taskTypes\.([A-Z0-9_]+)\.formBands\[(\d+)]\.(\w+)$/;
const FORMULA_PATH = /^taskTypes\.([A-Z0-9_]+)\.(itemFormula|itemRounding)$/;
const TASK_TYPE_PATH = /^taskTypes\.([A-Z0-9_]+)\./;
const OBJECTIVE_PATH = /^taskTypes\.([A-Z0-9_]+)\.objectiveRule\.(\w+)$/;
/** Settings of the whole version, not of a task type: the system sets them, an admin does not edit them. */
export const SYSTEM_PATH = /^(catalogVersion|azureBandMappingVersion)$/;

const unquote = (value: string | null): string => (value === null ? "—" : value.replace(/^"|"$/g, ""));

/** The formula as the server writes it in a diff, with trait names and the screen's signs. */
function formulaWords(value: string | null, taskType: string, traitNames: ReadonlyMap<string, string>, text: RubricEditText): string {
  if (value === null) return text.defaultFormula;
  const prefix = `${taskType}.`;
  const names = new Map([...traitNames].flatMap(([key, name]) =>
    key.startsWith(prefix) ? [[key.slice(prefix.length), name] as const] : []));
  return variablesInWords(unquote(value), variableWording(names, text)).replace(/ \* /g, " × ").replace(/ \/ /g, " ÷ ");
}

/** A rounding the version does not name is half up. */
function roundingWords(value: string | null, text: RubricEditText): string {
  const rounding = value === null ? "HALF_UP" : unquote(value);
  return (text as Readonly<Record<string, string | undefined>>)[`rounding${rounding}`] ?? rounding;
}

/** An answer-key rule value in words; an absent value is the default, which the server does not store. */
function objectiveWords(field: string, value: string | null, text: RubricEditText): string {
  const shown = value === null ? String((OBJECTIVE_DEFAULT_POLICY as Readonly<Record<string, unknown>>)[field] ?? "—") : unquote(value);
  return (text as Readonly<Record<string, string | undefined>>)[`${field}${shown}`] ?? shown;
}

/** A diff line in words: which task type, which trait, what kind of setting, and the two values. */
export function describeChange(
  change: Change,
  traitNames: ReadonlyMap<string, string>,
  text: RubricEditText,
): DescribedChange {
  const words = text as Readonly<Record<string, string | undefined>>;
  const setting = CHANGE_PATH.exec(change.path);
  if (setting) {
    const [, taskType, kind, trait] = setting;
    const name = traitNames.get(`${taskType}.${trait}`) ?? trait;
    const label = kind === "traitScales" ? text.changeScale : text.changeGate;
    const show = (value: string | null): string =>
      kind === "gateEnabled" ? (value === "true" ? text.on : value === "false" ? text.off : "—") : unquote(value);
    return { taskType, what: `${name} · ${label}`, before: show(change.beforeValue), after: show(change.afterValue) };
  }
  const formula = FORMULA_PATH.exec(change.path);
  if (formula) {
    const [, taskType, kind] = formula;
    const show = (value: string | null): string => kind === "itemFormula"
      ? formulaWords(value, taskType, traitNames, text)
      : roundingWords(value, text);
    return {
      taskType,
      what: kind === "itemFormula" ? text.changeFormula : text.changeRounding,
      before: show(change.beforeValue),
      after: show(change.afterValue),
    };
  }
  const objective = OBJECTIVE_PATH.exec(change.path);
  if (objective) {
    const [, taskType, field] = objective;
    return {
      taskType,
      // The points' box is named per family in the editor; a diff line has only the key, so it says points added/off.
      what: `${text.objectiveRule} · ${words[`change${field}`] ?? words[`field${field}`] ?? field}`,
      before: objectiveWords(field, change.beforeValue, text),
      after: objectiveWords(field, change.afterValue, text),
    };
  }
  const system = SYSTEM_PATH.exec(change.path);
  if (system) {
    return { taskType: null, what: words[`system${system[1]}`] ?? system[1], before: unquote(change.beforeValue), after: unquote(change.afterValue) };
  }
  const band = FORM_BAND_PATH.exec(change.path);
  if (band) {
    return {
      taskType: band[1],
      what: `${text.formBand} #${Number(band[2]) + 1} · ${words[`band${band[3]}`] ?? band[3]}`,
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
