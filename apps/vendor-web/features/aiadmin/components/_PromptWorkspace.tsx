"use client";

import { useMemo, useState, type ReactElement } from "react";
import { Alert, Button, ConfirmDialog, DashboardCard, Tabs, useLocale, useToast } from "@pte/ui";
import { scoringRubricDetailHref } from "@/features/scoringrubric/constants";
import { PROMPT_GUIDE_COPY } from "../promptGuide";
import {
  ApiError,
  getUserFacingApiErrorMessage,
  type CurrentUser,
  type PromptChecklistRow,
  type PromptContent,
  type PromptSectionUsage,
  type PromptCategory,
  type PromptTestResponse,
  type PromptWorkspaceResponse,
} from "@pte/api-client";
import { useChangePromptStatus, useSavePromptProposal, useTestPromptVersion } from "../api";
import { PROMPT_EDIT_COPY, fill } from "../promptEditConstants";
import { hasPromptTest, mayPropose, promptActions } from "../promptEditing";
import { scoringPromptTaskType } from "../promptLevels";
import { fromChecklistDraft } from "../promptChecklist";
import { draftChanged, draftIsComplete, toContent, toDraft, type PromptDocumentDraft } from "../promptText";
import { PromptDiffView } from "./_PromptDiffView";
import { PromptDocumentEditor } from "./_PromptDocumentEditor";
import { PromptGuideDialog } from "./_PromptGuideDialog";
import { PromptHistoryTab } from "./_PromptHistoryTab";
import { PromptProposalPanel } from "./_PromptProposalPanel";
import { PromptRejectDialog } from "./_PromptRejectDialog";
import { PromptTestPanel } from "./_PromptTestPanel";

interface PromptWorkspaceProps {
  category: PromptCategory;
  promptKey: string;
  workspace: PromptWorkspaceResponse;
  user: CurrentUser;
}

type Tab = "content" | "changes" | "history";

/** The step that reads a section an editor has just added, before the server labels it. */
const DEFAULT_USAGE: Partial<Record<PromptCategory, PromptSectionUsage>> = {
  GENERATION: "WRITE",
  SHARED: "WRITE",
  REVIEW: "REVIEW",
  SCORING: "SCORE",
};
type Dialog = "accept" | "drop" | "return" | null;

/** The server's code for a save made from a prompt that changed meanwhile. */
const CONCURRENT_CHANGE = "AI_PROMPT_CONCURRENT_CHANGE";

/**
 * One prompt as one form. It shows the version in use, or the open proposal when there is one; saving writes the
 * proposal, never the version in use, which only changes when a proposal is accepted.
 */
export const PromptWorkspace = ({ category, promptKey, workspace, user }: PromptWorkspaceProps): ReactElement => {
  const { live, proposal, history } = workspace;
  const lockedIds = workspace.lockedSectionIds ?? [];
  const rubricHref = category === "SCORING" ? scoringRubricDetailHref(scoringPromptTaskType(promptKey)) : undefined;
  const [guideOpen, setGuideOpen] = useState(false);
  const { locale } = useLocale();
  const copy = PROMPT_EDIT_COPY[locale === "vi" ? "vi" : "en"];
  const caller = { publicId: user.publicId, roles: user.roles };
  const actions = proposal ? promptActions(proposal, caller) : null;
  const canEdit = proposal ? (actions?.edit ?? false) : mayPropose(caller);
  const shown = proposal ?? live;
  const saved = useMemo(() => toDraft(shown.content, shown.checklist), [shown]);
  const [draft, setDraft] = useState<PromptDocumentDraft>(saved);
  // A proposal waiting for a reviewer opens on its changes: that is what the reviewer came to read.
  const [tab, setTab] = useState<Tab>(proposal?.status === "PENDING" && actions?.approve ? "changes" : "content");
  const [dialog, setDialog] = useState<Dialog>(null);
  const [latestTest, setLatestTest] = useState<PromptTestResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const save = useSavePromptProposal(category, promptKey);
  const test = useTestPromptVersion(proposal?.publicId ?? "");
  const change = useChangePromptStatus(proposal?.publicId ?? "");

  const dirty = draftChanged(saved, draft);
  const complete = draftIsComplete(draft);
  const busy = save.isPending || test.isPending || change.isPending;
  const { showToast } = useToast();
  // A failure is a toast in the page's language; the return dialog also shows it next to the reason being typed.
  const failure = (cause: unknown): void => {
    const message = cause instanceof ApiError && cause.code === CONCURRENT_CHANGE
      ? copy.BASE_CHANGED
      : getUserFacingApiErrorMessage(cause, copy.SAVE_ERROR);
    showToast(message, { tone: "error" });
    setError(message);
  };

  // An older version comes back into the editor as unsaved changes; saving it makes it the proposal, which is then
  // tested and accepted like any other change.
  const restore = (content: PromptContent, checklist?: PromptChecklistRow[]): void => {
    setError(null);
    setDraft(toDraft(content, checklist));
    setTab("content");
  };

  const move = (action: "SUBMIT" | "APPROVE" | "DISCARD" | "REJECT", reason?: string): void => {
    setError(null);
    change.mutate({ action, reason }, { onSuccess: () => setDialog(null), onError: failure });
  };

  const tested = hasPromptTest(category, promptKey);
  // The side column only exists while there is a proposal to act on or test; without one the editor takes the full width
  // instead of leaving an empty column beside it.
  const hasSidePanel = Boolean(proposal && (actions || tested));
  const notice =
    !proposal ? null
    : proposal.status === "PENDING" ? (actions?.approve ? null : copy.PENDING_NOTICE)
    : canEdit ? copy.EDITING_PROPOSAL
    : copy.OTHER_AUTHOR_NOTICE;

  return (
    <div className={hasSidePanel ? "grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]" : "grid gap-6"}>
      <DashboardCard className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium">{fill(copy.IN_USE, { n: live.versionNo })}</span>
          {dirty && <span className="text-xs text-[var(--cream-action)]">{copy.NOT_SAVED}</span>}
          <Button variant="primary" size="sm" className="ml-auto" onClick={() => setGuideOpen(true)}>
            {PROMPT_GUIDE_COPY[locale === "vi" ? "vi" : "en"].BUTTON}
          </Button>
        </div>
        <Tabs
          id="prompt-workspace-tabs"
          variant="default"
          value={tab}
          onChange={(next) => setTab(next === "changes" || next === "history" ? next : "content")}
          items={[
            { id: "content", label: copy.TAB_CONTENT },
            { id: "changes", label: copy.TAB_CHANGES },
            { id: "history", label: copy.TAB_HISTORY },
          ]}
        />
        {tab === "content" && (
          <div className="space-y-4">
            {notice && <Alert tone="info">{notice}</Alert>}
            <PromptDocumentEditor draft={draft} copy={copy} readOnly={!canEdit} lockedIds={lockedIds} rubricHref={rubricHref}
              usage={shown.sectionUsage} defaultUsage={DEFAULT_USAGE[category]} onChange={setDraft} />
            {canEdit && dirty && (
              <div className="sticky bottom-0 flex flex-wrap items-center justify-end gap-2 rounded-lg border border-[var(--shell-border)] bg-[var(--surface-card)] p-3">
                {!complete && <span className="mr-auto text-xs text-[var(--blush-action)]">{copy.INCOMPLETE}</span>}
                <Button variant="secondary" onClick={() => setDraft(saved)} disabled={busy}>{copy.CANCEL_EDITS}</Button>
                <Button
                  disabled={busy || !complete}
                  isLoading={save.isPending}
                  loadingText={copy.SAVING}
                  onClick={() => {
                    setError(null);
                    // The sample of the last run belongs to the content before this save.
                    save.mutate({
                      content: toContent(draft),
                      expectedLockVersion: proposal?.lockVersion,
                      baseVersionNo: live.versionNo,
                      checklist: draft.checklist ? fromChecklistDraft(draft.checklist) : undefined,
                    },
                      {
                        // The server may tidy what it stores (locked sections, spacing): show what was saved, so the
                        // editor is not left marked unsaved after a save that went through.
                        onSuccess: (stored) => {
                          setLatestTest(null);
                          setDraft(toDraft(stored.content, stored.checklist));
                        },
                        onError: failure,
                      });
                  }}
                >
                  {copy.SAVE_PROPOSAL}
                </Button>
              </div>
            )}
          </div>
        )}
        {tab === "changes" &&
          (proposal ? (
            <div className="space-y-3">
              <p className="text-sm font-medium text-[var(--ink-primary)]">{fill(copy.DIFF_TITLE, { n: live.versionNo })}</p>
              {dirty && <Alert tone="warning">{copy.DIFF_UNSAVED}</Alert>}
              <PromptDiffView before={live.assembledText} after={proposal.assembledText} copy={copy} />
            </div>
          ) : (
            <p className="text-sm text-[var(--ink-secondary)]">{copy.CHANGES_NONE}</p>
          ))}
        {tab === "history" && (
          <PromptHistoryTab history={history} copy={copy} onRestore={canEdit ? restore : undefined} restoring={busy} />
        )}
      </DashboardCard>
      {hasSidePanel && (
      <div className="space-y-6">
        {proposal && actions && (
          <PromptProposalPanel
            proposal={proposal}
            copy={copy}
            actions={actions}
            dirty={dirty}
            busy={busy}
            onSubmit={() => move("SUBMIT")}
            onAccept={() => setDialog("accept")}
            onReturn={() => setDialog("return")}
            onDrop={() => setDialog("drop")}
          />
        )}
        {proposal && tested && (
          <PromptTestPanel
            copy={copy}
            stored={proposal.test}
            latest={latestTest}
            canTest={Boolean(actions?.edit) && !dirty}
            running={test.isPending}
            error={test.isError ? getUserFacingApiErrorMessage(test.error, copy.SAVE_ERROR) : null}
            onRun={() => test.mutate(undefined, { onSuccess: setLatestTest })}
          />
        )}
      </div>
      )}
      <PromptGuideDialog open={guideOpen} sections={draft.sections} lockedIds={lockedIds}
        hasOutput={draft.sections.some((section) => section.fields !== null)}
        hasTokens={live.placeholders.length > 0} onClose={() => setGuideOpen(false)} />
      <ConfirmDialog
        open={dialog === "accept"}
        title={copy.CONFIRM_ACCEPT_TITLE}
        description={copy.CONFIRM_ACCEPT_BODY}
        confirmLabel={proposal?.status === "PENDING" ? copy.ACCEPT : copy.APPLY_NOW}
        cancelLabel={copy.CANCEL}
        isConfirming={change.isPending}
        onConfirm={() => move("APPROVE")}
        onClose={() => setDialog(null)}
      />
      <ConfirmDialog
        open={dialog === "drop"}
        title={copy.CONFIRM_DROP_TITLE}
        description={copy.CONFIRM_DROP_BODY}
        confirmLabel={copy.DROP}
        cancelLabel={copy.CANCEL}
        tone="danger"
        isConfirming={change.isPending}
        onConfirm={() => move("DISCARD")}
        onClose={() => setDialog(null)}
      />
      {dialog === "return" && (
        <PromptRejectDialog
          copy={copy}
          pending={change.isPending}
          error={error}
          onClose={() => setDialog(null)}
          onReject={(reason) => move("REJECT", reason)}
        />
      )}
    </div>
  );
};
