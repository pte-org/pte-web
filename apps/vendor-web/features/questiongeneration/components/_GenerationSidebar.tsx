"use client";

import type { ReactElement } from "react";
import { Textarea } from "@pte/ui";
import { GenerationDistribution } from "./_GenerationDistribution";
import { GenerationSummary } from "./_GenerationSummary";

type GenerationSidebarProps = Parameters<typeof GenerationSummary>[0];

/**
 * The summary, then how the questions are spread and the shared topics. These are the children of the side column
 * from the wide layout on; in one column the summary sits above the table and the rest below it.
 */
export const GenerationSidebar = (props: GenerationSidebarProps): ReactElement => {
  const { state, total, messages } = props;
  return (
    <>
      <GenerationSummary {...props} />
      <div className="order-3 space-y-5 xl:order-none">
        <GenerationDistribution selection={state.selection} total={total} messages={messages} />
        <Textarea
          id="generation-shared-topics"
          label={messages.sharedTopicsLabel}
          helperText={messages.sharedTopicsHint}
          rows={3}
          value={state.selection.sharedTopicText}
          onChange={(event) => state.setShared({ sharedTopicText: event.target.value })}
        />
      </div>
    </>
  );
};
