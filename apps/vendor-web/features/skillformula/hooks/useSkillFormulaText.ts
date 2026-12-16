"use client";

import { useMemo } from "react";
import { useLocale, type Locale } from "@pte/ui";
import { SKILL_FORMULA_EN, type SkillFormulaMessageKey, type SkillFormulaMessages } from "../messages/en";
import { SKILL_FORMULA_VI } from "../messages/vi";

export type MessageValues = Readonly<Record<string, string | number>>;

export interface SkillFormulaText {
  locale: Locale;
  messages: SkillFormulaMessages;
  format: (key: SkillFormulaMessageKey, values: MessageValues) => string;
  /** A code from the API (status, error) in words; one the copy does not know is shown as it is. */
  label: (code: string) => string;
}

export function useSkillFormulaText(): SkillFormulaText {
  const { locale } = useLocale();

  return useMemo(() => {
    const messages: SkillFormulaMessages = locale === "vi" ? SKILL_FORMULA_VI : SKILL_FORMULA_EN;
    const lookup = messages as Record<string, string | undefined>;
    return {
      locale,
      messages,
      format: (key, values) =>
        messages[key].replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match)),
      label: (code) => lookup[code] ?? code,
    };
  }, [locale]);
}
