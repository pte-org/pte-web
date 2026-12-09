"use client";

import type { ReactElement } from "react";
import { useRouter } from "next/navigation";
import { Alert, Button, Tabs, useRememberedState } from "@pte/ui";
import {
  QUESTION_BANK_TAB_ITEMS,
  QUESTION_BANK_TAB_POOLS,
  QUESTIONBANK_TEXT as RAW_QUESTIONBANK_TEXT,
  type QuestionBankTab,
} from "../constants";
import { useQuestions } from "../api";
import { sortByStatusRank } from "../questionOrder";
import { useQuestionTypes } from "@/features/questiontemplate/api";
import { QuestionTable } from "./_QuestionTable";
import { EXAM_TEMPLATE_SECTIONS, SCORE_TEMPLATE_ALL_TAB } from "@/features/scoretemplate/constants";
import { SectionPillTabs } from "./SectionPillTabs";
import { useAdminCopy } from "@/features/i18n/adminCopy";

const QUESTION_BANK_LOAD_SIZE = 1000;

export const QuestionBankView = (): ReactElement => {
  const T = useAdminCopy(RAW_QUESTIONBANK_TEXT);
  const router = useRouter();
  const [activeTab, setActiveTab] = useRememberedState<QuestionBankTab>("pool", "official", QUESTION_BANK_TAB_ITEMS.map((tab) => tab.id));
  const [section, setSection] = useRememberedState<string>("section", SCORE_TEMPLATE_ALL_TAB);
  // Not shown here: it warms the cache the detail page reads, so opening a question needs no extra wait.
  useQuestionTypes(false);
  const activePool = QUESTION_BANK_TAB_POOLS[activeTab];
  const otherPool = activeTab === "official" ? "PRACTICE" : "EXAM";
  const {
    data: questionPage,
    isError,
    isLoading,
    isPlaceholderData,
  } = useQuestions(
    { pool: activePool },
    0,
    QUESTION_BANK_LOAD_SIZE,
  );
  // Fast 1-item query to fetch the count of the other pool without loading full list
  const { data: otherPoolPage } = useQuestions({ pool: otherPool }, 0, 1);

  const officialCount =
    activeTab === "official"
      ? (questionPage?.meta?.totalElements ?? questionPage?.data?.length)
      : (otherPoolPage?.meta?.totalElements ?? otherPoolPage?.data?.length);
  const practiceCount =
    activeTab === "practice"
      ? (questionPage?.meta?.totalElements ?? questionPage?.data?.length)
      : (otherPoolPage?.meta?.totalElements ?? otherPoolPage?.data?.length);

  // After a pool switch the previous pool's rows linger as placeholder data; show a skeleton instead.
  const allQuestions = isPlaceholderData ? [] : (questionPage?.data ?? []);
  const questions = sortByStatusRank(
    section === SCORE_TEMPLATE_ALL_TAB
      ? allQuestions
      : allQuestions.filter((question) => question.skill.toUpperCase() === section),
  );
  const sectionCounts: Record<string, number> = {
    [SCORE_TEMPLATE_ALL_TAB]: allQuestions.length,
    ...Object.fromEntries(
      EXAM_TEMPLATE_SECTIONS.map((name) => [name, allQuestions.filter((q) => q.skill.toUpperCase() === name).length]),
    ),
  };

  const tabLabels = useAdminCopy({
    official: "Official",
    practice: "Practice",
  });

  const tabItems = [
    {
      id: "official",
      label: tabLabels.official,
      count: officialCount,
    },
    {
      id: "practice",
      label: tabLabels.practice,
      count: practiceCount,
    },
  ];

  const handleTabChange = (value: string): void => {
    const nextTab = QUESTION_BANK_TAB_ITEMS.find((tab) => tab.id === value)?.id;
    if (nextTab) setActiveTab(nextTab);
  };

  return (
    <div className="flex flex-col gap-5">
      {isError && <Alert tone="error">{T.LOAD_ERROR}</Alert>}

      <Tabs
        id="question-bank-pool-tabs"
        items={tabItems}
        value={activeTab}
        onChange={handleTabChange}
        variant="minimal"
        ariaLabel={T.POOL_TABS_ARIA_LABEL}
      />
      <SectionPillTabs value={section} onChange={setSection} counts={sectionCounts} />

      <QuestionTable
        key={activeTab}
        rememberViewAs={`questions-${activeTab}`}
        questions={questions}
        isLoading={isLoading || isPlaceholderData}
        showSkillColumn={section === SCORE_TEMPLATE_ALL_TAB}
        toolbarActions={
          <Button type="button" onClick={() => router.push("/admin/questions/new")}>
            + {T.ADD}
          </Button>
        }
      />
    </div>
  );
};
