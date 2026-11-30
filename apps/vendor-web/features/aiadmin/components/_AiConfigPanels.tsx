"use client";

import type { ReactElement } from "react";
import type { PlatformSettingResponse } from "@pte/api-client";
import { DashboardPanel, useLocale } from "@pte/ui";
import { useAiFeatures, useAiProviders, usePlatformSettingValues } from "../aiConfigApi";
import { AI_CONFIG_COPY, AI_SECTIONS, CHAT_DAILY_LIMIT_KEY, PRACTICE_SPEECH_AZURE_KEY } from "../aiConfigConstants";
import { AiBackupPanel } from "./_AiBackupPanel";
import { AiFeatureSection } from "./_AiFeatureSection";
import { AiHealthBanner } from "./_AiHealthBanner";
import { AiProvidersPanel } from "./_AiProvidersPanel";
import { ChatDailyLimit } from "./_ChatDailyLimit";
import { PracticeSpeechFact } from "./_PracticeSpeechFact";

const settingValue = (settings: readonly PlatformSettingResponse[] | undefined, key: string): string | undefined =>
  settings?.find((setting) => setting.key === key)?.value;

/** Every AI feature card, the shared backup and the providers, each viewed and edited in place. */
export const AiConfigPanels = (): ReactElement => {
  const { locale } = useLocale();
  const copy = AI_CONFIG_COPY[locale];
  const providers = useAiProviders();
  const features = useAiFeatures();
  const settings = usePlatformSettingValues();

  if (!providers.data || !features.data) {
    const failed = providers.isError || features.isError;
    return (
      <DashboardPanel title={copy.SECTION_providers} status={failed ? "error" : "loading"} loadingLabel={copy.LOADING}
        error={{
          title: copy.LOAD_ERROR,
          retryLabel: copy.RETRY,
          onRetry: () => { void providers.refetch(); void features.refetch(); },
        }} />
    );
  }

  const chatLimit = Number(settingValue(settings.data, CHAT_DAILY_LIMIT_KEY) ?? "0");
  const practiceAzure = settingValue(settings.data, PRACTICE_SPEECH_AZURE_KEY) === "true";
  return (
    <div className="space-y-6">
      <AiHealthBanner bindings={features.data} copy={copy} />
      {AI_SECTIONS.map((section) => (
        <AiFeatureSection key={section.id} section={section} bindings={features.data} providers={providers.data} copy={copy}>
          {section.id === "chat" && settings.data ? <ChatDailyLimit value={chatLimit} copy={copy} /> : null}
          {section.id === "scoring" && settings.data ? <PracticeSpeechFact azure={practiceAzure} copy={copy} /> : null}
        </AiFeatureSection>
      ))}
      <AiBackupPanel bindings={features.data} providers={providers.data} copy={copy} />
      <AiProvidersPanel providers={providers.data} copy={copy} />
    </div>
  );
};
