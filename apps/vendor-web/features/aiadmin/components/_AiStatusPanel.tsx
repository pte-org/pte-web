import type { ReactElement, ReactNode } from "react";
import Link from "next/link";
import type { AiStatusResponse } from "@pte/api-client";
import { Badge, DashboardPanel } from "@pte/ui";
import { AI_PROMPTS_PATH, type AiAdminCopy } from "../constants";

interface AiStatusPanelProps {
  status: AiStatusResponse;
  copy: AiAdminCopy;
}

const fill = (template: string, values: Record<string, string | number>): string =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, String(value)), template);

const LABEL = "text-xs font-semibold uppercase tracking-wide text-[var(--ink-muted)]";

/** One short fact: a small label over its value. */
const Fact = ({ label, children }: { label: string; children: ReactNode }): ReactElement => (
  <div className="min-w-0">
    <dt className={LABEL}>{label}</dt>
    <dd className="mt-1.5 text-sm font-medium text-[var(--ink-primary)]">{children}</dd>
  </div>
);

/** Whether question generation is on, how many task types it covers and which prompt version it uses. */
export const AiStatusPanel = ({ status, copy }: AiStatusPanelProps): ReactElement => (
  <DashboardPanel
    title={copy.STATUS_PANEL}
    actions={
      <Badge variant={status.generationEnabled ? "success" : "neutral"}>
        {status.generationEnabled ? copy.ENABLED : copy.DISABLED}
      </Badge>
    }
  >
    <div className="space-y-5">
      <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
        <Fact label={copy.TASK_TYPES}>{fill(copy.TASK_TYPES_VALUE, { count: status.supportedTaskTypes })}</Fact>
        <Fact label={copy.PROMPT_VERSION}>
          <Link href={AI_PROMPTS_PATH} className="text-[var(--action)] hover:underline">
            {fill(copy.PROMPT_VERSION_VALUE, { version: status.promptVersion })} ↗
          </Link>
        </Fact>
      </dl>
    </div>
  </DashboardPanel>
);
