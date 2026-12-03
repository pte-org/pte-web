"use client";

import { useState, type ReactElement } from "react";
import { PageHeader, Tabs, useRememberedState } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import { useApplicationQuestionsCopy } from "../applicationQuestionsCopy";
import { PLATFORM_SETTINGS_TABS, PLATFORM_SETTINGS_TEXT as RAW_PLATFORM_SETTINGS_TEXT } from "../constants";
import { ApplicationQuestionsSection } from "./ApplicationQuestionsSection";
import { PlatformSettingsView } from "./PlatformSettingsView";

const PARAMETERS_TAB = "parameters";
const QUESTIONS_TAB = "questions";
const TABS_ID = "platform-settings-tabs";

/**
 * The two halves save differently: parameters are saved together with one button, while a registration question
 * is saved the moment it is edited. Keeping them on separate tabs stops a switch toggled up top from looking saved
 * by something that happens further down.
 */
export const PlatformSettingsPage = (): ReactElement => {
  const T = useAdminCopy(RAW_PLATFORM_SETTINGS_TEXT);
  const tabText = useAdminCopy(PLATFORM_SETTINGS_TABS);
  const questionsText = useApplicationQuestionsCopy();
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);
  const [activeTab, setActiveTab] = useRememberedState<string>("tab", PARAMETERS_TAB);

  const tabs = [
    { id: PARAMETERS_TAB, label: tabText.PARAMETERS },
    { id: QUESTIONS_TAB, label: questionsText.TITLE },
  ];
  const current = activeTab === QUESTIONS_TAB ? QUESTIONS_TAB : PARAMETERS_TAB;

  return (
    <div className="flex flex-col gap-5">
      <div className="space-y-2">
        <PageHeader title={T.TITLE} />
        <p className="text-sm text-[var(--ink-secondary)]">{T.DESCRIPTION}</p>
      </div>
      <div className="flex items-start justify-between gap-3">
        <Tabs id={TABS_ID} value={current} onChange={setActiveTab} variant="minimal" items={tabs} className="min-w-0 flex-1" />
        <div ref={setActionsSlot} className="shrink-0 pt-1" />
      </div>
      {/* Both panels stay mounted: leaving the parameters tab must not throw away edits that are not saved yet. */}
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${PARAMETERS_TAB}`}
        aria-labelledby={`${TABS_ID}-tab-${PARAMETERS_TAB}`}
        hidden={current !== PARAMETERS_TAB}
      >
        <PlatformSettingsView actionsSlot={current === PARAMETERS_TAB ? actionsSlot : null} />
      </div>
      <div
        role="tabpanel"
        id={`${TABS_ID}-panel-${QUESTIONS_TAB}`}
        aria-labelledby={`${TABS_ID}-tab-${QUESTIONS_TAB}`}
        hidden={current !== QUESTIONS_TAB}
      >
        <ApplicationQuestionsSection />
      </div>
    </div>
  );
};
