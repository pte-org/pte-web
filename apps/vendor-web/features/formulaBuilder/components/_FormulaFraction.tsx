import type { ReactElement } from "react";
import type { FormulaBlock } from "@pte/api-client";
import { layoutFormula, type Layout } from "../formulaLayout";

const Piece = ({ layout }: { layout: Layout }): ReactElement => {
  switch (layout.kind) {
    case "text":
      return <span className="whitespace-nowrap">{layout.text}</span>;
    case "row":
      return (
        <span className="inline-flex flex-wrap items-center justify-center gap-1.5">
          {layout.parts.map((part, index) => <Piece key={index} layout={part} />)}
        </span>
      );
    case "fraction":
      return (
        <span className="inline-flex flex-col items-stretch text-center">
          <span className="px-2 pb-1"><Piece layout={layout.top} /></span>
          <span className="border-t border-current px-2 pt-1"><Piece layout={layout.bottom} /></span>
        </span>
      );
    case "bracket":
      return (
        <span className="inline-flex items-center gap-0.5">
          <span>{layout.sum ? "Σ(" : "("}</span>
          <Piece layout={layout.body} />
          <span>)</span>
        </span>
      );
  }
};

interface FormulaFractionProps {
  blocks: readonly FormulaBlock[];
  fallback: string;
  /** How a variable is called where its own name says too little. */
  variableText?: (name: string) => string;
}

/** The formula drawn with fraction bars, read only; `fallback` while the blocks are not yet a complete formula. */
export const FormulaFraction = ({ blocks, fallback, variableText }: FormulaFractionProps): ReactElement => {
  const layout = layoutFormula(blocks, variableText);
  return layout ? (
    <div className="overflow-x-auto py-1 text-center text-base text-[var(--ink-primary)]" data-formula-fraction>
      <Piece layout={layout} />
    </div>
  ) : (
    <p className="text-sm text-[var(--ink-muted)]">{fallback}</p>
  );
};
