import type { ReactElement } from "react";
import type { AiCallOutcome } from "@pte/api-client";
import { Badge, type BadgeVariant } from "@pte/ui";
import type { AiConfigCopy } from "../aiConfigConstants";

const VARIANT: Record<AiCallOutcome, BadgeVariant> = { OK: "success", FALLBACK_USED: "warning", FAILED: "danger" };

interface OutcomeBadgeProps {
  outcome: AiCallOutcome | null;
  copy: AiConfigCopy;
}

/** How the feature's last call on this server went. */
export const OutcomeBadge = ({ outcome, copy }: OutcomeBadgeProps): ReactElement => (
  <Badge variant={outcome ? VARIANT[outcome] : "neutral"}>
    {outcome ? copy[`OUTCOME_${outcome}`] : copy.OUTCOME_NONE}
  </Badge>
);
