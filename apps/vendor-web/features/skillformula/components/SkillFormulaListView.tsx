"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ActionMenu, Button, CheckCircleIcon, ConfirmDialog, CopyIcon, DashboardCard, DataTable, ErrorState, EyeIcon,
  PencilIcon, TrashIcon, UploadIcon, type ActionMenuItem,
} from "@pte/ui";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { useCurrentUser } from "@/features/auth/api";
import {
  useCreateSkillFormula, useDiscardSkillFormula, useSkillFormulaStatus, useSkillFormulaVersions,
} from "../api";
import { SKILL_FORMULA_NEW_HREF, skillFormulaEditHref, skillFormulaHref } from "../constants";
import { skillFormulaError } from "../errorMessage";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import { formulaActions } from "../permissions";
import { formulaColumns } from "./_formulaColumns";

const OPEN_LINK_CLASS = "inline-flex h-10 items-center whitespace-nowrap gap-1.5 rounded-lg px-2.5 text-sm font-medium "
  + "text-[var(--ink-secondary)] transition-colors hover:bg-[var(--surface-subtle)] hover:text-[var(--action)]";

/** Every version of the skill score formula. */
export const SkillFormulaListView = (): ReactElement => {
  const text = useSkillFormulaText();
  const { messages: M } = text;
  const router = useRouter();
  const current = useCurrentUser();
  const versions = useSkillFormulaVersions();
  const create = useCreateSkillFormula();
  const status = useSkillFormulaStatus();
  const discard = useDiscardSkillFormula();
  const [discarding, setDiscarding] = useState<SkillFormulaVersionResponse | null>(null);
  const roles = current.data?.roles ?? [];
  const failure = create.error ?? status.error ?? discard.error;

  const copyDraft = ({ name, blocks, rounding }: SkillFormulaVersionResponse): void =>
    create.mutate({ name, blocks, rounding },
      { onSuccess: (created) => router.push(skillFormulaEditHref(created.publicId)) });

  const rowActions = (version: SkillFormulaVersionResponse): ReactElement => {
    const actions = formulaActions(version.status, roles, version.authorUserPublicId === current.data?.publicId);
    const menu: ActionMenuItem[] = [];
    if (actions.edit) menu.push({ label: M.edit, icon: PencilIcon, href: skillFormulaEditHref(version.publicId) });
    if (actions.reject) menu.push({ label: M.review, icon: CheckCircleIcon, href: skillFormulaHref(version.publicId) });
    // A rejected version is sent back from the editor, which saves it first.
    if (actions.submit && version.status === "DRAFT") {
      menu.push({ label: M.submit, icon: UploadIcon, disabled: status.isPending,
        onSelect: () => status.mutate({ id: version.publicId, request: { target: "PENDING" } }) });
    }
    if (actions.create && version.status !== "DRAFT") {
      menu.push({ label: M.copyDraft, icon: CopyIcon, disabled: create.isPending, onSelect: () => copyDraft(version) });
    }
    if (actions.discard) menu.push({ label: M.discard, icon: TrashIcon, danger: true, onSelect: () => setDiscarding(version) });
    const canView = version.status !== "DRAFT";
    if (menu.length > 0) {
      const view: ActionMenuItem[] = canView && !actions.reject
        ? [{ label: M.view, icon: EyeIcon, href: skillFormulaHref(version.publicId) }]
        : [];
      return <div className="flex items-center justify-end"><ActionMenu items={[...view, ...menu]} label={M.rowActions} /></div>;
    }
    return (
      <div className="flex items-center justify-end">
        <Link href={skillFormulaHref(version.publicId)} className={OPEN_LINK_CLASS}>
          <EyeIcon className="h-4 w-4" />{M.view}
        </Link>
      </div>
    );
  };

  return (
    <DashboardCard className="space-y-4">
      {versions.isError && <ErrorState title={M.loadError} />}
      {failure && <ErrorState title={skillFormulaError(failure, M)} />}
      <DataTable columns={formulaColumns(text)} rows={versions.data ?? []} getRowKey={(version) => version.publicId}
        isLoading={versions.isLoading} emptyTitle={M.empty} searchPlaceholder={M.search} searchAriaLabel={M.search}
        density="compact" clientSidePagination rowActionsHeader={M.actionsHeader} rowActions={rowActions}
        toolbarActions={formulaActions("DRAFT", roles, false).create
          ? <Link href={SKILL_FORMULA_NEW_HREF}><Button>{M.create}</Button></Link>
          : undefined} />
      <ConfirmDialog open={discarding !== null} title={M.discardTitle} description={M.discardBody} confirmLabel={M.discard}
        cancelLabel={M.cancel} tone="danger" isConfirming={discard.isPending} onClose={() => setDiscarding(null)}
        onConfirm={() => discarding && discard.mutate(discarding.publicId, { onSettled: () => setDiscarding(null) })} />
    </DashboardCard>
  );
};
