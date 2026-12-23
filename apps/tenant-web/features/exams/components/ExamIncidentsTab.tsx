"use client";
import { useState, type ReactElement } from "react";
import { CollapsibleSection } from "@pte/ui";
import { IncidentListView } from "@/features/proctor/components/IncidentListView";
import { useIncidentsList } from "@/features/proctor/api";
import { HostIncidentDetailModal } from "./HostIncidentDetailModal";
import { GradingIssueSection } from "./GradingIssueSection";
import { useHostGradingIssues } from "../api/gradingIssues";
import { useGradingIssueText } from "../hooks/useGradingIssueText";

interface ExamIncidentsTabProps {
  sessionPublicId: string;
}

const SECTION_CLASS = "rounded-xl border border-[var(--shell-border)] bg-[var(--surface-card)] p-5";

/** Proctor incidents still being worked on: reported, in progress or escalated. */
const useOpenProctorIncidentCount = (sessionPublicId: string): number => {
  const reported = useIncidentsList(sessionPublicId, { status: "NEW", page: 0, size: 1 });
  const inProgress = useIncidentsList(sessionPublicId, { status: "IN_PROGRESS", page: 0, size: 1 });
  const escalated = useIncidentsList(sessionPublicId, { status: "ESCALATED", page: 0, size: 1 });
  return [reported, inProgress, escalated].reduce((sum, query) => sum + (query.data?.meta.totalElements ?? 0), 0);
};

/**
 * Every problem raised about the exam, in two sections like "Người dự thi & giám thị": the proctors' incidents during
 * the exam and the examiners' grading issues. A section with open items opens by itself until the host toggles it.
 */
export function ExamIncidentsTab({ sessionPublicId }: ExamIncidentsTabProps): ReactElement {
  const text = useGradingIssueText();
  const issuesQuery = useHostGradingIssues(sessionPublicId);
  const openGradingIssues = (issuesQuery.data ?? []).filter((issue) => issue.status === "OPEN").length;
  const openProctorIncidents = useOpenProctorIncidentCount(sessionPublicId);
  const [proctorExpanded, setProctorExpanded] = useState<boolean | null>(null);
  const [examinerExpanded, setExaminerExpanded] = useState<boolean | null>(null);
  const openCount = (count: number): ReactElement => (
    <span className={count > 0 ? "text-sm font-medium text-orange-700" : "text-sm text-[var(--ink-secondary)]"}>
      {text.openCount.replace("{count}", String(count))}
    </span>
  );

  return (
    <div className="flex flex-col gap-5">
      <CollapsibleSection title={text.proctorSection} className={SECTION_CLASS}
        expanded={proctorExpanded ?? openProctorIncidents > 0} onExpandedChange={setProctorExpanded}
        actions={openCount(openProctorIncidents)}>
        <IncidentListView
          sessionPublicId={sessionPublicId}
          audience="host"
          renderDetail={(incidentPublicId, onClose) => (
            <HostIncidentDetailModal
              key={incidentPublicId}
              sessionPublicId={sessionPublicId}
              incidentPublicId={incidentPublicId}
              onClose={onClose}
            />
          )}
        />
      </CollapsibleSection>

      <CollapsibleSection title={text.examinerSection} className={SECTION_CLASS}
        expanded={examinerExpanded ?? openGradingIssues > 0} onExpandedChange={setExaminerExpanded}
        actions={openCount(openGradingIssues)}>
        <GradingIssueSection sessionPublicId={sessionPublicId} issuesQuery={issuesQuery} />
      </CollapsibleSection>
    </div>
  );
}
