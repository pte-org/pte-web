"use client";

import { useState, type ReactElement } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Alert, Button, ConfirmDialog, DashboardCard, ErrorState, LoadingState, formatShortDateTime, useDashboardBreadcrumbLabel,
} from "@pte/ui";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { useCurrentUser } from "@/features/auth/api";
import { useSkillFormulaStatus, useSkillFormulaVersion } from "../api";
import { skillFormulaEditHref } from "../constants";
import { skillFormulaError } from "../errorMessage";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import { formulaActions } from "../permissions";
import { ActivateFormulaDialog } from "./_ActivateFormulaDialog";
import { FormulaHeader } from "./_FormulaHeader";
import { FormulaSummary } from "./_FormulaSummary";

/** Who wrote the version and when it moved on. */
const FormulaFacts = ({ version }: { version: SkillFormulaVersionResponse }): ReactElement => {
  const { messages: M, locale } = useSkillFormulaText();
  const when = (value: string | null): string | null =>
    value ? formatShortDateTime(value, locale === "vi" ? "vi" : "en") : null;
  const facts = [
    { name: M.author, value: version.authorName },
    { name: M.updatedBy, value: version.updatedByName },
    { name: M.submittedAt, value: when(version.submittedAt) },
    { name: M.activatedAt, value: when(version.activatedAt) },
    { name: M.retiredAt, value: when(version.retiredAt) },
  ].filter((fact) => fact.value);

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
      {facts.map((fact) => (
        <div key={fact.name} className="flex gap-2">
          <dt className="text-[var(--ink-secondary)]">{fact.name}</dt>
          <dd className="text-[var(--ink-primary)]">{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
};

/** One version, read only; approving and rejecting a pending one happen here. */
export const SkillFormulaView = ({ id }: { id: string }): ReactElement => {
  const { messages: M, format } = useSkillFormulaText();
  const query = useSkillFormulaVersion(id);
  const current = useCurrentUser();
  const status = useSkillFormulaStatus();
  const [dialog, setDialog] = useState<"ACTIVATE" | "REJECT" | null>(null);
  const version = query.data;
  useDashboardBreadcrumbLabel(usePathname(), version ? `${version.name} v${version.versionNo}` : undefined);

  if (query.isLoading) return <LoadingState rows={5} />;
  if (!version) return <ErrorState title={M.loadError} />;

  const actions = formulaActions(version.status, current.data?.roles ?? [],
    version.authorUserPublicId === current.data?.publicId);
  const failure = status.error ? skillFormulaError(status.error, M) : null;
  const close = (): void => {
    setDialog(null);
    status.reset();
  };

  return (
    <div className="space-y-5">
      <FormulaHeader title={version.name} versionNo={version.versionNo} status={version.status} actions={
        <>
          {actions.edit && (
            <Link href={skillFormulaEditHref(id)}><Button variant="secondary">{M.edit}</Button></Link>
          )}
          {actions.reject && <Button variant="ghost" onClick={() => setDialog("REJECT")}>{M.reject}</Button>}
          {actions.activate && <Button onClick={() => setDialog("ACTIVATE")}>{M.activate}</Button>}
        </>
      } />
      {version.status === "PENDING" && <Alert>{M.pendingNote}</Alert>}
      <DashboardCard>
        <FormulaSummary blocks={version.blocks} expression={version.expression} rounding={version.rounding}
          scaleMin={version.scaleMin} scaleMax={version.scaleMax} />
      </DashboardCard>
      <FormulaFacts version={version} />
      {dialog === "ACTIVATE" && (
        <ActivateFormulaDialog candidate={version} pending={status.isPending} error={failure} onClose={close}
          onConfirm={(activeVersionId) => status.mutate({ id, request: {
            target: "ACTIVE", expectedActiveVersionPublicId: activeVersionId, lockVersion: version.lockVersion,
          } }, { onSuccess: close })} />
      )}
      <ConfirmDialog open={dialog === "REJECT"} title={format("rejectTitle", { name: version.name, versionNo: version.versionNo })}
        description={failure ?? M.rejectBody} confirmLabel={M.reject} cancelLabel={M.cancel} tone="danger"
        isConfirming={status.isPending} onClose={close}
        onConfirm={() => status.mutate({ id, request: { target: "REJECTED" } }, { onSuccess: close })} />
    </div>
  );
};
