"use client";

import { Fragment, useState, type ReactElement, type ReactNode } from "react";
import type { AiFeatureBindingResponse, AiProviderResponse } from "@pte/api-client";
import {
  BookOpenIcon, Button, ClipboardIcon, DashboardPanel, PencilIcon, SlidersIcon,
  TableBody, TableCell, TableHead, TableHeader, TableRoot, TableRow,
} from "@pte/ui";
import { AI_FEATURE_GROUPS, targetOf, type AiConfigCopy, type AiGroupId, type AiRow } from "../aiConfigConstants";
import type { CardSettings } from "../hooks/useCardDraft";
import { AiEditDrawer } from "./_AiEditDrawer";
import { ProviderCell, StatusCell } from "./_AiFeatureRowCells";

interface AiFeatureTableProps {
  bindings: readonly AiFeatureBindingResponse[];
  providers: readonly AiProviderResponse[];
  settings: CardSettings;
  copy: AiConfigCopy;
  onOpenBackup: () => void;
}

const GROUP_ICON: Record<AiGroupId, ReactNode> = {
  generation: <PencilIcon className="h-4 w-4" />,
  scoring: <ClipboardIcon className="h-4 w-4" />,
  learning: <BookOpenIcon className="h-4 w-4" />,
};

/** Each group's tint, from the shared palette, so the jobs are told apart at a glance. */
const GROUP_TONE: Record<AiGroupId, string> = {
  generation: "bg-[var(--sky-tint)] text-[var(--sky-action)]",
  scoring: "bg-[var(--cream-tint)] text-[var(--cream-action)]",
  learning: "bg-[var(--mint-tint)] text-[var(--mint-action)]",
};

const rowLabel = (row: AiRow, copy: AiConfigCopy): string =>
  row.feature ? copy[`FEATURE_${row.feature}`] : copy.PRACTICE_SPEECH;

/** Every AI feature in one table, grouped by job; each line opens its own edit panel. */
export const AiFeatureTable = ({ bindings, providers, settings, copy, onOpenBackup }: AiFeatureTableProps): ReactElement => {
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
              <TableHead>{copy.COL_status}</TableHead>
              <TableHead className="w-12"><span className="sr-only">{copy.EDIT}</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {AI_FEATURE_GROUPS.map((group) => (
              <Fragment key={group.id}>
                <TableRow>
                  <TableCell colSpan={4} className={GROUP_TONE[group.id]}>
                    <span className="flex items-center gap-2 text-sm font-semibold">
                      {GROUP_ICON[group.id]}{copy[`GROUP_${group.id}`]}
                    </span>
                  </TableCell>
                </TableRow>
                {group.rows.map((row) => (
                  <TableRow key={row.feature ?? row.extra}>
                    <TableCell className="text-sm text-[var(--ink-secondary)]">{rowLabel(row, copy)}</TableCell>
                    <TableCell><ProviderCell row={row} binding={bindingOf(row)} bindings={bindings} providers={providers}
                      settings={settings} copy={copy} /></TableCell>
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
        <AiEditDrawer target={targetOf(editing)} label={rowLabel(editing, copy)} bindings={bindings} providers={providers}
          settings={settings} copy={copy} onClose={() => setEditing(null)} onOpenBackup={onOpenBackup} />
      ) : null}
    </DashboardPanel>
  );
};
