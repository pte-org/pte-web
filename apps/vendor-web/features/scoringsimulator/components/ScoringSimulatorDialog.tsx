"use client";

import { useState, type ReactElement } from "react";
import { Button, CalculatorIcon, Modal, TabPanel, Tabs, useLocale } from "@pte/ui";
import { SIMULATOR_TEXT, SKILL_SIMULATOR_TEXT } from "../constants";
import { ScoringSimulatorView } from "./ScoringSimulatorView";
import { SkillSimulatorView } from "./_SkillSimulatorView";

const TABS_ID = "scoring-simulator-mode";
type SimulatorMode = "item" | "skill";

export interface ScoringSimulatorDialogProps {
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
  variant?: "primary" | "secondary" | "danger" | "ghost";
  appearance?: "fill" | "outline" | "ghost";
  className?: string;
}

/**
 * A button that opens the scoring simulator in a dialog, with two modes: one item's score from its traits, and the
 * skill and Overall scores from task-type scores. A mode loads only while it is shown.
 */
export const ScoringSimulatorDialog = ({
  fullWidth = false,
  size,
  variant,
  appearance,
  className,
}: ScoringSimulatorDialogProps = {}): ReactElement => {
  const { locale } = useLocale();
  const T = SIMULATOR_TEXT[locale === "vi" ? "vi" : "en"];
  const S = SKILL_SIMULATOR_TEXT[locale === "vi" ? "vi" : "en"];
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<SimulatorMode>("item");

  return (
    <>
      <Button
        type="button"
        fullWidth={fullWidth}
        size={size}
        variant={variant}
        appearance={appearance}
        className={className}
        leftIcon={<CalculatorIcon className="h-4 w-4" />}
        onClick={() => setOpen(true)}
      >
        {T.title}
      </Button>
      <Modal open={open} title={T.title} size="wide" closeOnBackdropClick onClose={() => setOpen(false)}>
        <div className="space-y-4">
          <Tabs id={TABS_ID} variant="segmented" ariaLabel={S.tabsLabel} value={mode}
            onChange={(value) => setMode(value === "skill" ? "skill" : "item")}
            items={[{ id: "item", label: S.tabItem }, { id: "skill", label: S.tabSkill }]} />
          <TabPanel id={`${TABS_ID}-item`} active={mode === "item"}>
            {mode === "item" && <ScoringSimulatorView />}
          </TabPanel>
          <TabPanel id={`${TABS_ID}-skill`} active={mode === "skill"}>
            {mode === "skill" && <SkillSimulatorView />}
          </TabPanel>
        </div>
      </Modal>
    </>
  );
};
