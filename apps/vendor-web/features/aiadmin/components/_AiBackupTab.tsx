"use client";

import { useState, type ReactElement } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import { Button, DashboardPanel, PencilIcon, TableBody, TableCell, TableHead, TableHeader, TableRoot, TableRow } from "@pte/ui";
import { BACKUP_TARGET, type AiConfigCopy } from "../aiConfigConstants";
import type { CardSettings } from "../hooks/useCardDraft";
import { AiEditDrawer } from "./_AiEditDrawer";
import { ProviderCell } from "./_AiFeatureRowCells";

interface AiBackupTabProps {
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  settings: CardSettings;
  copy: AiConfigCopy;
}

/** The one backup every text feature falls back to: its provider, text model and optional picture model. */
export const AiBackupTab = ({ bindings, providers, settings, copy }: AiBackupTabProps): ReactElement => {
  const [editing, setEditing] = useState(false);
  return (
    <DashboardPanel title={copy.BACKUP_TITLE} subtitle={copy.BACKUP_TAB_HINT}
      actions={<Button size="sm" variant="secondary" leftIcon={<PencilIcon className="h-3.5 w-3.5" />}
        onClick={() => setEditing(true)}>{copy.EDIT}</Button>}>
      <TableRoot>
        <TableHeader>
          <TableRow>
            <TableHead>{copy.COL_feature}</TableHead>
            <TableHead>{copy.COL_provider}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {BACKUP_TARGET.features.map((feature) => (
            <TableRow key={feature}>
              <TableCell className="text-sm text-[var(--ink-secondary)]">{copy[`FEATURE_${feature}`]}</TableCell>
              <TableCell>
                <ProviderCell row={{ feature }} binding={bindings.find((binding) => binding.feature === feature)}
                  bindings={bindings} providers={providers} settings={settings} copy={copy} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </TableRoot>
      {editing ? (
        <AiEditDrawer target={BACKUP_TARGET} label={copy.BACKUP_TITLE} bindings={bindings} providers={providers}
          settings={settings} copy={copy} onClose={() => setEditing(false)} />
      ) : null}
    </DashboardPanel>
  );
};
