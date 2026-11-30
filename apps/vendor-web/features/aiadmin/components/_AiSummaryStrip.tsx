import type { ReactElement } from "react";
import type { AiFeatureBindingResponse } from "@pte/api-client";
import { AlertTriangleIcon, CheckCircleIcon, ClockIcon, ShieldIcon, StatCard } from "@pte/ui";
import { MODEL_ONLY_OF, type AiConfigCopy } from "../aiConfigConstants";

interface AiSummaryStripProps {
  bindings: readonly AiFeatureBindingResponse[];
  copy: AiConfigCopy;
}

const ICON = "h-4 w-4";

/** How the configured features are doing, counted from their last call on this server. */
export const AiSummaryStrip = ({ bindings, copy }: AiSummaryStripProps): ReactElement => {
  const active = bindings.filter((binding) => !binding.feature.startsWith("BACKUP_")
    && (MODEL_ONLY_OF[binding.feature] ? Boolean(binding.model) : Boolean(binding.providerId)));
  const count = (outcome: AiFeatureBindingResponse["lastOutcome"]): number =>
    active.filter((binding) => binding.lastOutcome === outcome).length;
  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
      <StatCard compact accent="mint" icon={<CheckCircleIcon className={ICON} />} label={copy.SUMMARY_OK}
        value={`${count("OK")}/${active.length}`} />
      <StatCard compact accent="cream" icon={<ShieldIcon className={ICON} />} label={copy.SUMMARY_FALLBACK} value={String(count("FALLBACK_USED"))} />
      <StatCard compact accent="blush" icon={<AlertTriangleIcon className={ICON} />} label={copy.SUMMARY_FAILED} value={String(count("FAILED"))} />
      <StatCard compact accent="sky" icon={<ClockIcon className={ICON} />} label={copy.SUMMARY_IDLE} value={String(count(null))} />
    </div>
  );
};
