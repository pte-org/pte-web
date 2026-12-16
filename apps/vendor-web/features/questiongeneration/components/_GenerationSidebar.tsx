"use client";

import type { ReactElement } from "react";
import { GenerationMixSlot } from "./_GenerationMixNote";
import { GenerationDistribution } from "./_GenerationDistribution";
import { GenerationSummary } from "./_GenerationSummary";

type GenerationSidebarProps = Parameters<typeof GenerationSummary>[0];

/**
 * The summary, the template note, then how the questions are spread. These are the children of the side column from
 * the wide layout on; in one column the summary sits above the table and the distribution below it.
 */
export const GenerationSidebar = (props: GenerationSidebarProps): ReactElement => {
  const { state, total, messages } = props;
  return (
    <>
      <GenerationSummary {...props} />
      {/* Right behind the summary: it explains why the shortcut level is greyed out. */}
      <div className="order-1 xl:order-none">
        <GenerationMixSlot mix={props.mix} shares={props.shares} state={state} messages={messages} />
      </div>
      <div className="order-3 space-y-5 xl:order-none">
        <GenerationDistribution selection={state.selection} total={total} messages={messages} />
      </div>
    </>
  );
};
