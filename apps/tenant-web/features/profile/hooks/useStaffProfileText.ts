"use client";

import { useMemo } from "react";
import { useLocale } from "@pte/ui";
import { STAFF_PROFILE_EN, type StaffProfileMessages } from "../messages/en";
import { STAFF_PROFILE_VI } from "../messages/vi";

export const useStaffProfileText = (): StaffProfileMessages => {
  const { locale, t } = useLocale();
  return useMemo(() => {
    const catalog = locale === "vi" ? STAFF_PROFILE_VI : STAFF_PROFILE_EN;
    return Object.fromEntries(
      Object.entries(catalog).map(([key, fallback]) => [key, t(`tenant.staffProfile.${key}`, fallback)]),
    ) as StaffProfileMessages;
  }, [locale, t]);
};
