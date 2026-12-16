"use client";

import { useState, type ReactElement } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ActionMenu, Button, ConfirmDialog, DashboardCard, ErrorState, FormField, Input, Select, UnsavedChangesGuard, useDashboardBreadcrumbLabel,
} from "@pte/ui";
import type { ScoreRounding, SkillFormulaVersionResponse } from "@pte/api-client";
import { useDiscardSkillFormula, useSkillFormulaStatus } from "../api";
import { toApiBlocks } from "../../formulaBuilder/blockTree";
import { BlockBuilder } from "../../formulaBuilder/components/_BlockBuilder";
import { useFormulaDraft } from "../../formulaBuilder/hooks/useFormulaDraft";
import { MAX_FORMULA_NAME, ROUNDING_OPTIONS, SKILL_FORMULA_BASE_PATH } from "../constants";
import { scaleText } from "../display";
import { skillFormulaError } from "../errorMessage";
import { useFormulaCheck } from "../hooks/useFormulaCheck";
import { useFormulaSave } from "../hooks/useFormulaSave";
import { useSkillFormulaText } from "../hooks/useSkillFormulaText";
import { skillFormulaKit } from "../kit";
import { FormulaHeader } from "./_FormulaHeader";
import { FormulaPreview } from "./_FormulaPreview";

interface SkillFormulaEditorProps {
  /** Absent for a new formula, which gets its version on the first save. */
  version?: SkillFormulaVersionResponse;
  mayDiscard?: boolean;
}

const SCALE_ID = "skill-scale";
/** Shaped like the field beside it, greyed because it is worked out, not typed. */
const SCALE_CLASS = "flex h-10 items-center rounded-lg border border-[var(--control-border)] "
  + "bg-[var(--surface-subtle)] px-3 text-sm text-[var(--ink-primary)]";

/** A new, draft or rejected formula being worked on: save it, send it for review, or throw it away. */
export const SkillFormulaEditor = ({ version, mayDiscard = false }: SkillFormulaEditorProps): ReactElement => {
  const text = useSkillFormulaText();
  const { messages: M, label } = text;
  const router = useRouter();
  const draft = useFormulaDraft(version?.blocks ?? []);
  const [name, setName] = useState(version?.name ?? "");
  const [rounding, setRounding] = useState<ScoreRounding>(version?.rounding ?? "HALF_UP");
  const request = { blocks: toApiBlocks(draft.blocks), rounding };
  const [discarding, setDiscarding] = useState(false);
  const check = useFormulaCheck(request, draft.blocks);
  const form = useFormulaSave(version, { name, ...request });
  const status = useSkillFormulaStatus();
  const discard = useDiscardSkillFormula();
  const title = version?.name ?? M.create;
  useDashboardBreadcrumbLabel(usePathname(), version ? `${title} v${version.versionNo}` : title);

  const named = name.trim() !== "";
  const savable = named && check.result?.valid === true;
  const busy = form.pending || form.created || status.isPending || discard.isPending;
  const failure = form.error ?? status.error ?? discard.error;
  const rejected = version?.status === "REJECTED";

  // Once it is pending the page around this editor shows the read-only view.
  const send = (): void => {
    if (version) status.mutate({ id: version.publicId, request: { target: "PENDING" } });
  };
  // Saving a rejected version reopens it as a draft on the server; only then can it be submitted again.
  const submit = (): void => (rejected ? form.save(send) : send());

  return (
    <div className="space-y-5">
      <FormulaHeader title={title} versionNo={version?.versionNo} status={version?.status} unsaved={form.dirty} actions={
        <>
          <Button variant="secondary" onClick={() => form.save()} disabled={busy || !form.dirty || !savable}>{M.save}</Button>
          <Button onClick={submit} disabled={!version || busy || !savable || (form.dirty && !rejected)}>{M.submit}</Button>
          {version && mayDiscard && (
            <ActionMenu label={M.moreActions}
              items={[{ label: M.discard, danger: true, disabled: busy, onSelect: () => setDiscarding(true) }]} />
          )}
        </>
      } />
      {failure && <ErrorState title={skillFormulaError(failure, M)} />}
      <DashboardCard className="space-y-5">
        <Input label={M.name} required maxLength={MAX_FORMULA_NAME} value={name}
          error={form.dirty && !named ? M.nameRequired : undefined} onChange={(event) => setName(event.target.value)} />
        <BlockBuilder id="skill-formula-builder" kit={skillFormulaKit(M)} draft={draft} check={check} />
        <FormulaPreview blocks={request.blocks} check={check} />
        <div className="grid items-start gap-4 sm:grid-cols-2">
          <Select label={M.rounding} value={rounding}
            options={ROUNDING_OPTIONS.map((value) => ({ value, label: label(`rounding${value}`) }))}
            onChange={(event) => setRounding(event.target.value as ScoreRounding)} />
          <FormField id={SCALE_ID} label={M.scale} helperText={M.scaleHint}>
            <output id={SCALE_ID} className={SCALE_CLASS}>
              {scaleText(check.result?.scaleMin ?? null, check.result?.scaleMax ?? null, text)}
            </output>
          </FormField>
        </div>
      </DashboardCard>
      <ConfirmDialog open={discarding} title={M.discardTitle} description={M.discardBody} confirmLabel={M.discard}
        cancelLabel={M.cancel} tone="danger" isConfirming={discard.isPending} onClose={() => setDiscarding(false)}
        onConfirm={() => version && discard.mutate(version.publicId, {
          onSuccess: () => router.push(SKILL_FORMULA_BASE_PATH), onSettled: () => setDiscarding(false),
        })} />
      <UnsavedChangesGuard isDirty={form.dirty} isSaving={form.pending} onNavigate={(href) => router.push(href)}
        onSaveAndLeave={savable ? form.saveAndLeave : undefined} />
    </div>
  );
};
