"use client";

import type { ReactElement } from "react";
import { Select } from "@pte/ui";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { SIMULATOR_STATUS_LABELS, type SkillSimulatorText } from "../constants";

interface FormulaPickerProps {
  versions: readonly SkillFormulaVersionResponse[];
  /** Empty for the formula in force. */
  value: string;
  onChange: (value: string) => void;
  lang: "vi" | "en";
  text: SkillSimulatorText;
}

const fill = (template: string, values: Record<string, string | number>): string =>
  template.replace(/\{(\w+)\}/g, (placeholder, name: string) => (name in values ? String(values[name]) : placeholder));

/** Which formula to try: the one in force, or another saved version. */
export const FormulaPicker = ({ versions, value, onChange, lang, text: T }: FormulaPickerProps): ReactElement => {
  const active = versions.find((version) => version.status === "ACTIVE");
  const options = [
    { value: "", label: active ? fill(T.formulaActive, { name: active.name, version: active.versionNo }) : T.formulaCurrent },
    ...versions.filter((version) => version.status !== "ACTIVE").map((version) => ({
      value: version.publicId,
      label: fill(T.formulaOption, { name: version.name, version: version.versionNo,
        status: SIMULATOR_STATUS_LABELS[version.status]?.[lang] ?? version.status }),
    })),
  ];

  return (
    <div className="w-80 max-w-full">
      <Select label={T.formula} size="sm" value={value === active?.publicId ? "" : value} options={options}
        onChange={(event) => onChange(event.target.value)} />
    </div>
  );
};
