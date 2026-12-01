import type { ReactElement } from "react";
import { Button, ChevronLeftIcon } from "@pte/ui";
import type { BatchMessages } from "../messages/en";
import type { BatchFocus } from "../hooks/useBatchFocus";

interface BatchFocusNavProps {
  focus: BatchFocus;
  /** The batch is over as the person sees it: the server finished and the replay on screen too. */
  finished: boolean;
  messages: BatchMessages;
}

/**
 * Above the job being watched. On the left, once the batch is over, the way back to the batch's results (a batch-level
 * view, so it is kept apart from the job buttons); on the right, the buttons that move from job to job. Nothing here
 * moves by itself; the person decides when to go to another job or to the results.
 */
export const BatchFocusNav = ({ focus, finished, messages }: BatchFocusNavProps): ReactElement => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <div>
      {finished && (
        <Button
          size="sm"
          variant="ghost"
          leftIcon={<ChevronLeftIcon className="h-3.5 w-3.5" />}
          onClick={() => focus.focus(null)}
        >
          {messages.backToResults}
        </Button>
      )}
    </div>
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="ghost"
        disabled={focus.previousId === null}
        onClick={() => focus.previousId && focus.focus(focus.previousId)}
      >
        {`‹ ${messages.previousJob}`}
      </Button>
      <Button
        size="sm"
        variant="secondary"
        disabled={focus.nextId === null}
        onClick={() => focus.nextId && focus.focus(focus.nextId)}
      >
        {`${messages.nextJob} ›`}
      </Button>
    </div>
  </div>
);
