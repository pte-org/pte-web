"use client";

import { useMemo } from "react";
import { useLocale } from "@pte/ui";
import { STUDENT_PHOTO_TEXT, type StudentPhotoText } from "../constants";

/** The student-photo copy in the active language, falling back to the English defaults. */
export function useStudentPhotoText(): StudentPhotoText {
  const { t } = useLocale();
  return useMemo(
    () =>
      Object.fromEntries(
        Object.entries(STUDENT_PHOTO_TEXT).map(([key, value]) => [
          key,
          t(`tenant.studentPhoto.${key}`, value),
        ]),
      ) as StudentPhotoText,
    [t],
  );
}

export const fillName = (template: string, name: string): string =>
  template.replace("{name}", name);
