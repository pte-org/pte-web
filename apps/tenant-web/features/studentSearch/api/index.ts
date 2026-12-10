"use client";

import {
  bulkCreateUsers,
  listClassMemberships,
  listStudentRoster,
  reactivateUser,
  removeStudentPhoto,
  setStudentPhoto,
  suspendUser,
  uploadStudentPhoto,
  type BulkCreateUsersResponse,
  type ClassMembershipResponse,
  type PagedResult,
  type StudentRosterQuery,
  type StudentRosterRow,
  type UserResponse,
} from "@pte/api-client";
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type UseMutationResult,
  type UseQueryResult,
} from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { TENANT_USERS_QUERY_KEY } from "@/features/exams/constants";
import { buildBulkCreateRequest } from "@/features/examoperations/rosterRequest";
import type { RosterCreateInput } from "@/features/examoperations/types";
import { HOST_DASHBOARD_QUERY_KEY } from "@/features/hostDashboard/constants";
import { STUDENT_DETAIL_QUERY_KEY } from "@/features/studentDetail/api";
import { CLASS_MEMBERSHIPS_QUERY_KEY, STUDENT_ROSTER_QUERY_KEY } from "../constants";

/**
 * Kept for the Classes ImportOrAssignModal. The Students page uses the
 * server-side roster query below and never downloads this whole list.
 */
export function useClassMemberships(): UseQueryResult<ClassMembershipResponse[]> {
  return useQuery({
    queryKey: CLASS_MEMBERSHIPS_QUERY_KEY,
    queryFn: () => listClassMemberships(apiClient),
  });
}

/** Creates one student account from the add-student form. */
export function useCreateTenantStudents(): UseMutationResult<
  BulkCreateUsersResponse,
  unknown,
  RosterCreateInput
> {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input) =>
      bulkCreateUsers(apiClient, buildBulkCreateRequest(input)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: TENANT_USERS_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: STUDENT_ROSTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: HOST_DASHBOARD_QUERY_KEY });
    },
  });
}

/** Server-side roster query; every input is part of the cache identity. */
export function useStudentRoster(
  query: StudentRosterQuery,
  enabled = true,
): UseQueryResult<PagedResult<StudentRosterRow>> {
  return useQuery({
    queryKey: [
      ...STUDENT_ROSTER_QUERY_KEY,
      query.search ?? "",
      query.page,
      query.size,
      query.programPublicId ?? "",
      query.classPublicId ?? "",
      query.status ?? "ALL",
      query.assignmentStatus ?? "ALL",
      query.photoStatus ?? "ALL",
      query.sort ?? "CREATED_AT",
      query.direction ?? "DESC",
    ],
    queryFn: () => listStudentRoster(apiClient, query),
    placeholderData: keepPreviousData,
    enabled,
  });
}

export function useSuspendStudent(): UseMutationResult<UserResponse, unknown, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (publicId) => suspendUser(apiClient, publicId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: STUDENT_ROSTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: TENANT_USERS_QUERY_KEY });
    },
  });
}

export function useReactivateStudent(): UseMutationResult<UserResponse, unknown, string> {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (publicId) => reactivateUser(apiClient, publicId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: STUDENT_ROSTER_QUERY_KEY });
      void queryClient.invalidateQueries({ queryKey: TENANT_USERS_QUERY_KEY });
    },
  });
}

function useInvalidateStudents(): () => void {
  const queryClient = useQueryClient();
  return () => {
    void queryClient.invalidateQueries({ queryKey: STUDENT_ROSTER_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: TENANT_USERS_QUERY_KEY });
    void queryClient.invalidateQueries({ queryKey: STUDENT_DETAIL_QUERY_KEY });
  };
}

/** Uploads the file to Cloudinary, then attaches it to the student as their reference photo. */
export function useUploadStudentPhoto(): UseMutationResult<
  UserResponse,
  unknown,
  { publicId: string; file: File }
> {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: async ({ publicId, file }) =>
      setStudentPhoto(apiClient, publicId, await uploadStudentPhoto(apiClient, file)),
    onSuccess: invalidate,
  });
}

export function useRemoveStudentPhoto(): UseMutationResult<UserResponse, unknown, string> {
  const invalidate = useInvalidateStudents();
  return useMutation({
    mutationFn: (publicId) => removeStudentPhoto(apiClient, publicId),
    onSuccess: invalidate,
  });
}
