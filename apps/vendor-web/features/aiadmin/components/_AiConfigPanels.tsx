"use client";

import { useState, type ReactElement } from "react";
import type { PlatformSettingResponse } from "@pte/api-client";
import { Button, DashboardPanel, Tabs, useLocale } from "@pte/ui";
import { useAiFeatures, useAiProviders, useCheckConnections, usePlatformSettingValues } from "../aiConfigApi";
import { AI_CONFIG_COPY, CHAT_DAILY_LIMIT_KEY } from "../aiConfigConstants";
import type { CardSettings } from "../hooks/useCardDraft";
import { AiConnectionCheck } from "./_AiConnectionCheck";
import { AiFeatureTable } from "./_AiFeatureTable";
import { AiHealthBanner } from "./_AiHealthBanner";
import { AiProvidersPanel } from "./_AiProvidersPanel";
import { AiSummaryStrip } from "./_AiSummaryStrip";

type AiTab = "features" | "providers";
const TABS: readonly AiTab[] = ["features", "providers"];

const settingValue = (settings: readonly PlatformSettingResponse[] | undefined, key: string): string | undefined =>
  settings?.find((setting) => setting.key === key)?.value;

/** AI management: how the features are doing, then the features (each with its own backup) and the providers. */
export const AiConfigPanels = (): ReactElement => {
  const { locale } = useLocale();
  const copy = AI_CONFIG_COPY[locale];
  const providers = useAiProviders();
  const features = useAiFeatures();
  const settingsQuery = usePlatformSettingValues();
  const check = useCheckConnections();
  const [tab, setTab] = useState<AiTab>("features");
  const [checking, setChecking] = useState(false);

  if (!providers.data || !features.data) {
    const failed = providers.isError || features.isError;
    return (
      <DashboardPanel title={copy.PAGE_TITLE} status={failed ? "error" : "loading"} loadingLabel={copy.LOADING}
        error={{
          title: copy.LOAD_ERROR,
          retryLabel: copy.RETRY,
          onRetry: () => { void providers.refetch(); void features.refetch(); },
        }} />
    );
  }

  const bindings = features.data;
  const settings: CardSettings = {
    chatLimit: Number(settingValue(settingsQuery.data, CHAT_DAILY_LIMIT_KEY) ?? "0"),
  };
  const runCheck = (): void => { setChecking(true); check.mutate(bindings); };

  return (
    <DashboardPanel title={copy.PAGE_TITLE} subtitle={copy.PAGE_HINT}
      actions={<Button size="sm" onClick={runCheck} isLoading={check.isPending}>{copy.CHECK_ALL}</Button>}>
      <div className="space-y-5">
        <AiSummaryStrip bindings={bindings} copy={copy} />
        <AiHealthBanner bindings={bindings} copy={copy} />
        <Tabs variant="minimal" value={tab} onChange={(next) => setTab(TABS.find((id) => id === next) ?? "features")}
          items={TABS.map((id) => ({ id, label: copy[`TAB_${id}`] }))} />
        {tab === "features" ? (
          <AiFeatureTable bindings={bindings} providers={providers.data} settings={settings} copy={copy} />
        ) : null}
        {tab === "providers" ? <AiProvidersPanel providers={providers.data} copy={copy} /> : null}
      </div>
      {checking ? <AiConnectionCheck check={check} copy={copy} onClose={() => setChecking(false)} /> : null}
    </DashboardPanel>
  );
};
