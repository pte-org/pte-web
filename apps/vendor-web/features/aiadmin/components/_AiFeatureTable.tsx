"use client";

import { Fragment, useState, type ReactElement } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import {
  Button, DashboardPanel, SlidersIcon, TableBody, TableCell, TableHead, TableHeader, TableRoot, TableRow,
} from "@pte/ui";
import { AI_FEATURE_GROUPS, type AiConfigCopy, type AiRow } from "../aiConfigConstants";
import type { CardSettings } from "../hooks/useCardDraft";
import { AiEditDrawer } from "./_AiEditDrawer";
import { BackupCell, ProviderCell, StatusCell } from "./_AiFeatureRowCells";
import { GROUP_ICON, GROUP_TONE } from "./_AiGroupStyle";

interface AiFeatureTableProps {
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  settings: CardSettings;
  copy: AiConfigCopy;
}

const rowLabel = (row: AiRow, copy: AiConfigCopy): string => copy[`FEATURE_${row.feature}`];

/** Every AI feature in one table, grouped by job; each line opens its own edit panel. */
export const AiFeatureTable = ({ bindings, providers, settings, copy }: AiFeatureTableProps): ReactElement => {
  const [editing, setEditing] = useState<AiRow | null>(null);
  const bindingOf = (row: AiRow): AiFeatureBindingResponse | undefined =>
    bindings.find((binding) => binding.feature === row.feature);

  return (
    <DashboardPanel title={copy.FEATURES_TITLE} subtitle={copy.FEATURES_HINT}>
      <TableRoot>
          <TableHeader>
            <TableRow>
              <TableHead>{copy.COL_feature}</TableHead>
              <TableHead>{copy.COL_provider}</TableHead>
              <TableHead>{copy.COL_backup}</TableHead>
              <TableHead>{copy.COL_status}</TableHead>
              <TableHead className="w-12"><span className="sr-only">{copy.EDIT}</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {AI_FEATURE_GROUPS.map((group) => (
              <Fragment key={group.id}>
                <TableRow>
                  <TableCell colSpan={5} className={GROUP_TONE[group.id]}>
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      {GROUP_ICON[group.id]}{copy[`GROUP_${group.id}`]}
                    </span>
                  </TableCell>
                </TableRow>
                {group.rows.map((row) => (
                  <TableRow key={row.feature}>
                    <TableCell className="text-sm text-[var(--ink-secondary)]">{rowLabel(row, copy)}</TableCell>
                    <TableCell><ProviderCell row={row} binding={bindingOf(row)} bindings={bindings} providers={providers}
                      settings={settings} copy={copy} /></TableCell>
                    <TableCell><BackupCell binding={bindingOf(row)} copy={copy} /></TableCell>
                    <TableCell><StatusCell row={row} binding={bindingOf(row)} bindings={bindings} copy={copy} /></TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant="ghost" aria-label={`${copy.EDIT} ${rowLabel(row, copy)}`}
                        onClick={() => setEditing(row)}><SlidersIcon className="h-4 w-4" /></Button>
                    </TableCell>
                  </TableRow>
                ))}
              </Fragment>
            ))}
          </TableBody>
      </TableRoot>
      {editing ? (
        <AiEditDrawer row={editing} bindings={bindings} providers={providers}
          settings={settings} copy={copy} onClose={() => setEditing(null)} />
      ) : null}
    </DashboardPanel>
  );
};
