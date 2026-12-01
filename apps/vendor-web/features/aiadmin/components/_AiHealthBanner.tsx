"use client";

import type { ReactElement } from "react";
import type { AiFeatureBindingResponse } from "@pte/api-client";
import { Alert, useLocale } from "@pte/ui";
import { fill, type AiConfigCopy } from "../aiConfigConstants";
import { callReason } from "../aiConfigReasons";

interface AiHealthBannerProps {
  bindings: readonly AiFeatureBindingResponse[];
  copy: AiConfigCopy;
}

/** Says which features are failing and why in plain words, so the admin knows a key needs changing. */
export const AiHealthBanner = ({ bindings, copy }: AiHealthBannerProps): ReactElement | null => {
  const { locale } = useLocale();
  const troubled = bindings.filter((binding) =>
    binding.lastOutcome === "FAILED" || binding.lastOutcome === "FALLBACK_USED");
  if (troubled.length === 0) return null;
  const anyFailed = troubled.some((binding) => binding.lastOutcome === "FAILED");
  return (
    <Alert tone={anyFailed ? "error" : "warning"} title={copy.HEALTH_TITLE}>
      <ul className="list-disc space-y-1 pl-5">
        {troubled.map((binding) => (
          <li key={binding.feature}>
            {fill(binding.lastOutcome === "FAILED" ? copy.HEALTH_LINE : copy.HEALTH_FALLBACK, {
              feature: copy[`FEATURE_${binding.feature}`],
              reason: callReason(locale, binding.lastCode),
            })}
          </li>
        ))}
      </ul>
      <p className="mt-2">{copy.HEALTH_HINT}</p>
    </Alert>
  );
};
