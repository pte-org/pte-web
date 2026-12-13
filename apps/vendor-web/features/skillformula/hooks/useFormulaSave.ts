"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useLeaveAfterSave } from "@pte/ui";
import type { FormulaCreateRequest, SkillFormulaVersionResponse } from "@pte/api-client";
import { useCreateSkillFormula, useUpdateSkillFormula } from "../api";
import { skillFormulaEditHref } from "../constants";

export interface FormulaSave {
  dirty: boolean;
  /** True once the first save of a new formula went through; the page is about to move to that draft. */
  created: boolean;
  pending: boolean;
  error: Error | null;
  /** `then` runs after an existing version was saved. */
  save: (then?: () => void) => void;
  /** For the unsaved-changes guard: save, then go where the user was heading. */
  saveAndLeave: (proceed: () => void) => void;
}

/** Saves what the editor holds: the first save of a new formula creates its version, later ones update it. */
export function useFormulaSave(
  version: SkillFormulaVersionResponse | undefined,
  values: FormulaCreateRequest,
): FormulaSave {
  const router = useRouter();
  const leaveAfterSave = useLeaveAfterSave();
  const create = useCreateSkillFormula();
  const update = useUpdateSkillFormula();
  const snapshot = JSON.stringify(values);
  // What the server holds; on the first render the editor still shows exactly that.
  const [saved, setSaved] = useState(snapshot);
  // The lock version this editor read, not one a background refetch may bring.
  const [lockVersion, setLockVersion] = useState(version?.lockVersion ?? 0);
  const [created, setCreated] = useState(false);

  const createVersion = (leaving: boolean): void =>
    create.mutate(values, {
      onSuccess: (result) => {
        setCreated(true);
        if (leaving) return leaveAfterSave.settle();
        // Going clean makes the guard drop its history entry; move to the saved draft once that has happened.
        window.addEventListener("popstate", () => router.replace(skillFormulaEditHref(result.publicId)), { once: true });
      },
    });

  const updateVersion = (id: string, then?: () => void): void =>
    update.mutate({ id, request: { ...values, lockVersion } }, {
      onSuccess: (result) => {
        setLockVersion(result.lockVersion);
        setSaved(snapshot);
        leaveAfterSave.settle();
        then?.();
      },
    });

  const run = (leaving: boolean, then?: () => void): void =>
    version ? updateVersion(version.publicId, then) : createVersion(leaving);

  return {
    dirty: !created && snapshot !== saved,
    created,
    pending: create.isPending || update.isPending,
    error: create.error ?? update.error,
    save: (then) => run(false, then),
    saveAndLeave: (proceed) => leaveAfterSave.request(proceed, () => run(true)),
  };
}
