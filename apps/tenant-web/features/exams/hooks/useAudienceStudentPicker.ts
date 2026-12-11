"use client";

import { useCallback, useMemo, useState } from "react";
import type { AudienceSourceRequest, BusyMember } from "@pte/api-client";
import { useAllTenantClasses } from "@/features/classes/api";
import { useTenantStudents } from "@/features/examoperations/api";
import { useMyOrganizations, usePrograms } from "@/features/programs/api";
import { useClassMemberships } from "@/features/studentSearch/api";
import { AUDIENCE_FILTER_ALL, AUDIENCE_FILTER_NO_CLASS } from "../constants";

export interface AudienceOption {
  label: string;
  value: string;
}

export interface AudienceStudent {
  publicId: string;
  fullName: string;
  /** Email and student code, joined for the secondary line of a row. */
  contact: string;
  /** Program and class, or `undefined` when the student has no class yet. */
  group?: { className: string; programName: string };
  /** The overlapping exam that already takes the student; they cannot be picked while it does. */
  busy?: BusyMember;
  /** The student has no reference photo, so they cannot be assigned until the host uploads one. */
  missingPhoto?: boolean;
}

export interface UseAudienceStudentPickerOptions {
  open: boolean;
  sources: readonly AudienceSourceRequest[];
  onSourcesChange: (nextSources: AudienceSourceRequest[]) => void;
  /** Students hidden from the list, e.g. those already enrolled in the exam. */
  excludedStudentIds?: ReadonlySet<string>;
  /** When set, only these students are listed, e.g. those enrolled in the exam. */
  allowedStudentIds?: ReadonlySet<string>;
  /** Students another exam takes during this exam's window: listed but not pickable, with the reason. */
  busyStudents?: ReadonlyMap<string, BusyMember>;
}

export interface UseAudienceStudentPickerResult {
  search: string;
  programFilter: string;
  classFilter: string;
  programOptions: AudienceOption[];
  classOptions: AudienceOption[];
  /** Students matching the current filters, in display order. */
  students: AudienceStudent[];
  selectedIds: ReadonlySet<string>;
  /** How many of the filtered students are currently selected. */
  selectedInFilterCount: number;
  /** Filtered students that can be ticked: free ones, plus busy ones already picked so they can be unticked. */
  selectableInFilterCount: number;
  /** Picked students another exam takes during this window; the exam cannot be created while any remain. */
  busySelectedCount: number;
  loading: boolean;
  onSearchChange: (search: string) => void;
  onProgramFilterChange: (programPublicId: string) => void;
  onClassFilterChange: (classPublicId: string) => void;
  toggleStudent: (studentPublicId: string) => void;
  /** Selects every filtered student, or deselects them all when they already are. */
  toggleAllFiltered: () => void;
  clearSelection: () => void;
}

export function useAudienceStudentPicker({
  open,
  sources,
  onSourcesChange,
  excludedStudentIds,
  allowedStudentIds,
  busyStudents,
}: UseAudienceStudentPickerOptions): UseAudienceStudentPickerResult {
  const [search, setSearch] = useState("");
  const [programFilter, setProgramFilter] = useState(AUDIENCE_FILTER_ALL);
  const [classFilter, setClassFilter] = useState(AUDIENCE_FILTER_ALL);

  const { data: tenantClasses = [], isLoading: classesLoading } = useAllTenantClasses(open);
  const { data: tenantStudents = [], isLoading: studentsLoading } = useTenantStudents(open);
  const { data: organizations = [] } = useMyOrganizations(open);
  const organizationPublicId = organizations[0]?.publicId ?? "";
  const { data: programs = [], isLoading: programsLoading } = usePrograms(
    organizationPublicId,
    open,
  );
  const { data: classMemberships = [], isLoading: membershipsLoading } = useClassMemberships();

  const membershipByStudent = useMemo(
    () =>
      new Map(
        classMemberships.map((membership) => [membership.studentPublicId, membership] as const),
      ),
    [classMemberships],
  );

  const programOptions = useMemo(
    () =>
      programs
        .filter((program) => program.status === "ACTIVE")
        .map((program) => ({ label: program.name, value: program.publicId })),
    [programs],
  );
  const classOptions = useMemo(
    () =>
      tenantClasses
        .filter(
          (studentClass) =>
            studentClass.status === "ACTIVE" &&
            (programFilter === AUDIENCE_FILTER_ALL ||
              studentClass.programPublicId === programFilter),
        )
        .map((studentClass) => ({
          label:
            programFilter === AUDIENCE_FILTER_ALL
              ? `${studentClass.className} (${studentClass.programName})`
              : studentClass.className,
          value: studentClass.classPublicId,
        })),
    [programFilter, tenantClasses],
  );

  const normalizedSearch = search.trim().toLowerCase();
  const students = useMemo<AudienceStudent[]>(
    () =>
      tenantStudents
        .filter((student) => student.status === "ACTIVE")
        .flatMap((student) => {
          if (excludedStudentIds?.has(student.publicId)) return [];
          if (allowedStudentIds && !allowedStudentIds.has(student.publicId)) return [];
          const membership = membershipByStudent.get(student.publicId);
          if (
            programFilter !== AUDIENCE_FILTER_ALL &&
            membership?.programPublicId !== programFilter
          ) {
            return [];
          }
          if (classFilter === AUDIENCE_FILTER_NO_CLASS) {
            if (membership) return [];
          } else if (
            classFilter !== AUDIENCE_FILTER_ALL &&
            membership?.classPublicId !== classFilter
          ) {
            return [];
          }
          if (
            normalizedSearch &&
            ![student.fullName, student.email, student.username, student.studentCode ?? ""].some(
              (value) => value.toLowerCase().includes(normalizedSearch),
            )
          ) {
            return [];
          }
          return [
            {
              publicId: student.publicId,
              fullName: student.fullName,
              contact: [student.email, student.studentCode].filter(Boolean).join(" · "),
              group: membership
                ? { className: membership.className, programName: membership.programName }
                : undefined,
              busy: busyStudents?.get(student.publicId),
              missingPhoto: !student.hasPhoto,
            },
          ];
        })
        .sort((left, right) => left.fullName.localeCompare(right.fullName)),
    [
      allowedStudentIds,
      busyStudents,
      classFilter,
      excludedStudentIds,
      membershipByStudent,
      normalizedSearch,
      programFilter,
      tenantStudents,
    ],
  );

  const selectedIds = useMemo(
    () =>
      new Set(
        sources
          .filter((source) => source.sourceType === "STUDENT")
          .map((source) => source.sourcePublicId),
      ),
    [sources],
  );
  const selectedInFilterCount = useMemo(
    () => students.filter((student) => selectedIds.has(student.publicId)).length,
    [selectedIds, students],
  );
  // A busy or photo-less student stays tickable only to be unticked; select-all never adds one.
  const selectableStudents = useMemo(
    () =>
      students.filter(
        (student) => (!student.busy && !student.missingPhoto) || selectedIds.has(student.publicId),
      ),
    [selectedIds, students],
  );
  const missingPhotoIds = useMemo(
    () => new Set(students.filter((student) => student.missingPhoto).map((s) => s.publicId)),
    [students],
  );
  const busySelectedCount = useMemo(
    () => [...selectedIds].filter((studentPublicId) => busyStudents?.has(studentPublicId)).length,
    [busyStudents, selectedIds],
  );

  const onSearchChange = useCallback((nextSearch: string): void => setSearch(nextSearch), []);
  const onProgramFilterChange = useCallback((programPublicId: string): void => {
    setProgramFilter(programPublicId);
    // A class filter from another program would silently match nobody.
    setClassFilter(AUDIENCE_FILTER_ALL);
  }, []);
  const onClassFilterChange = useCallback(
    (classPublicId: string): void => setClassFilter(classPublicId),
    [],
  );

  const toggleStudent = useCallback(
    (studentPublicId: string): void => {
      if (
        !selectedIds.has(studentPublicId) &&
        (busyStudents?.has(studentPublicId) || missingPhotoIds.has(studentPublicId))
      ) {
        return;
      }
      onSourcesChange(
        selectedIds.has(studentPublicId)
          ? sources.filter(
              (source) =>
                !(source.sourceType === "STUDENT" && source.sourcePublicId === studentPublicId),
            )
          : [...sources, { sourceType: "STUDENT", sourcePublicId: studentPublicId }],
      );
    },
    [busyStudents, missingPhotoIds, onSourcesChange, selectedIds, sources],
  );

  const toggleAllFiltered = useCallback((): void => {
    if (selectableStudents.length === 0) return;
    const filteredIds = new Set(selectableStudents.map((student) => student.publicId));
    if (selectedInFilterCount === selectableStudents.length) {
      onSourcesChange(
        sources.filter(
          (source) => !(source.sourceType === "STUDENT" && filteredIds.has(source.sourcePublicId)),
        ),
      );
      return;
    }
    onSourcesChange([
      ...sources,
      ...selectableStudents
        .filter((student) => !selectedIds.has(student.publicId))
        .map((student) => ({ sourceType: "STUDENT" as const, sourcePublicId: student.publicId })),
    ]);
  }, [onSourcesChange, selectableStudents, selectedIds, selectedInFilterCount, sources]);

  const clearSelection = useCallback((): void => onSourcesChange([]), [onSourcesChange]);

  return {
    search,
    programFilter,
    classFilter,
    programOptions,
    classOptions,
    students,
    selectedIds,
    selectedInFilterCount,
    selectableInFilterCount: selectableStudents.length,
    busySelectedCount,
    loading: studentsLoading || classesLoading || programsLoading || membershipsLoading,
    onSearchChange,
    onProgramFilterChange,
    onClassFilterChange,
    toggleStudent,
    toggleAllFiltered,
    clearSelection,
  };
}
