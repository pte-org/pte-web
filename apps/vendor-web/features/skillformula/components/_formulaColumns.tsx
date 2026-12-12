import { Badge, formatShortDateTime, type DataTableColumn } from "@pte/ui";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { FORMULA_STATUS_VARIANTS } from "../constants";
import { readableExpression, scaleText } from "../display";
import type { SkillFormulaText } from "../hooks/useSkillFormulaText";

export function formulaColumns(text: SkillFormulaText): DataTableColumn<SkillFormulaVersionResponse>[] {
  const { messages: M, locale, label } = text;
  const lang = locale === "vi" ? "vi" : "en";
  return [
    { key: "name", label: M.name, header: M.name, filterAccessor: (version) => version.name,
      cell: (version) => <span className="block max-w-xs truncate font-medium" title={version.name}>{version.name}</span> },
    { key: "version", label: M.columnVersion, header: M.columnVersion, filterAccessor: (version) => version.versionNo,
      cell: (version) => <span className="font-medium">{version.versionNo}</span> },
    { key: "status", label: M.columnStatus, header: M.columnStatus, filterAccessor: (version) => version.status,
      filterOptions: [{ value: "", label: M.allStatuses },
        ...Object.keys(FORMULA_STATUS_VARIANTS).map((status) => ({ value: status, label: label(`status${status}`) }))],
      cell: (version) => <Badge variant={FORMULA_STATUS_VARIANTS[version.status]}>{label(`status${version.status}`)}</Badge> },
    { key: "formula", label: M.columnFormula, header: M.columnFormula,
      filterAccessor: (version) => readableExpression(version.expression),
      cell: (version) => (
        <span className="block max-w-xs truncate font-mono text-xs" title={readableExpression(version.expression)}>
          {readableExpression(version.expression)}
        </span>
      ) },
    { key: "scale", label: M.columnScale, header: M.columnScale,
      cell: (version) => <span className="whitespace-nowrap">{scaleText(version.scaleMin, version.scaleMax, text)}</span> },
    { key: "rounding", label: M.columnRounding, header: M.columnRounding,
      cell: (version) => label(`rounding${version.rounding}`) },
    { key: "updatedBy", label: M.columnUpdatedBy, header: M.columnUpdatedBy,
      filterAccessor: (version) => version.updatedByName ?? "",
      cell: (version) => version.updatedByName ?? version.authorName ?? "—" },
    { key: "updatedAt", label: M.columnUpdatedAt, header: M.columnUpdatedAt,
      filterAccessor: (version) => version.updatedAt ?? "",
      cell: (version) => (version.updatedAt ? formatShortDateTime(version.updatedAt, lang) : "—") },
  ];
}
