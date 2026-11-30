import type { ReactElement, ReactNode } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { DashboardPanel } from "@pte/ui";
import type { AiConfigCopy, AiSection } from "../aiConfigConstants";
import { AiFeatureRow } from "./_AiFeatureRow";

interface AiFeatureSectionProps {
  section: AiSection;
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  copy: AiConfigCopy;
  /** Settings shown under the rows, such as the chatbot's daily limit. */
  children?: ReactNode;
}

/** One AI feature card: a row per provider/model slot, then the feature's own settings. */
export const AiFeatureSection = ({ section, bindings, providers, copy, children }: AiFeatureSectionProps): ReactElement => {
  const byFeature = new Map(bindings.map((binding) => [binding.feature, binding]));
  const generatorProviderId = byFeature.get("GENERATION_GENERATOR")?.providerId ?? null;
  return (
    <DashboardPanel title={copy[`SECTION_${section.id}`]}>
      <div className="space-y-4">
        <div>
          {section.features.map((feature) => (
            <AiFeatureRow key={feature} feature={feature} binding={byFeature.get(feature)} providers={providers}
              generatorProviderId={generatorProviderId} copy={copy} />
          ))}
        </div>
        {children}
      </div>
    </DashboardPanel>
  );
};
