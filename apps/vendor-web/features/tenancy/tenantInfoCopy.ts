"use client";

import { useLocale } from "@pte/ui";

const EN = { STUDENTS_UNIT: "students" };

const VI: typeof EN = { STUDENTS_UNIT: "học viên" };

export const useTenantInfoCopy = (): typeof EN => {
  const { locale } = useLocale();
  return locale === "vi" ? VI : EN;
};

/** "50 học viên" / "50 students": a bare number does not say what is being counted. */
export const formatStudentCount = (count: number, unit: string): string => `${count} ${unit}`;
