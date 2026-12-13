"use client";

import type { ReactElement, ReactNode } from "react";
import { Tabs, useRememberedState } from "@pte/ui";
import { CRITERIA_TABS, CRITERIA_TAB_STATE, type CriteriaTab } from "../constants";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";

const TABS_ID = "scoring-criteria-tabs";

interface CriteriaTabsProps {
  /** Supplied by the page so this feature does not depend on the rubric one. */
  itemCriteria: ReactNode;
  skillScale: ReactNode;
}

/** The scoring criteria page: how one item is scored, and how item scores become a skill score. */
export const CriteriaTabs = ({ itemCriteria, skillScale }: CriteriaTabsProps): ReactElement => {
  const { messages: M } = useSkillFormulaText();
  const [tab, setTab] = useRememberedState<CriteriaTab>(CRITERIA_TAB_STATE, "items", CRITERIA_TABS);

  return (
    <div className="flex flex-col gap-5">
      <Tabs
        id={TABS_ID}
        variant="minimal"
        ariaLabel={M.tabsLabel}
        value={tab}
        items={[
          { id: "items", label: M.tabItems },
          { id: "skill", label: M.tabSkill },
        ]}
        onChange={(next) => setTab(next === "skill" ? "skill" : "items")}
      />
      {tab === "items" ? itemCriteria : skillScale}
    </div>
  );
};
