"use client";

import type { ReactElement } from "react";
import { GenerationDistribution } from "./_GenerationDistribution";
import { GenerationSummary } from "./_GenerationSummary";

type GenerationSidebarProps = Parameters<typeof GenerationSummary>[0];

/**
 * The summary, then how the questions are spread. These are the children of the side column from the wide layout
 * on; in one column the summary sits above the table and the distribution below it. Kept short enough to stay in
 * view whole, so it needs no scroll of its own.
 */
export const GenerationSidebar = (props: GenerationSidebarProps): ReactElement => {
  const { state, total, messages } = props;
  return (
    <>
      <GenerationSummary {...props} />
      <div className="order-3 space-y-5 xl:order-none">
        <GenerationDistribution selection={state.selection} total={total} messages={messages} />
      </div>
    </>
  );
};
