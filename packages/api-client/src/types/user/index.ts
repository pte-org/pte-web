import type { PagedResult } from "../../client/client";

/** Matches iam's real `UserResponse` record exactly. */
export interface UserResponse {
  publicId: string;
  username: string;
  email: string;
  fullName: string;
  tenantId: string | null;
  status: "ACTIVE" | "SUSPENDED";
  roles: string[];
  studentCode: string | null;
  className: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  organizationType?: string | null;
  mustChangePassword: boolean;
  archived: boolean;
  /** A reference photo is on file; students without one cannot be assigned to an exam. */
  hasPhoto: boolean;
}

/** Matches identity's real `UserDirectoryEntryResponse` record exactly. */
export interface UserDirectoryEntryResponse {
  publicId: string;
  fullName: string;
}

export type ExamStaffRole = "PROCTOR" | "EXAMINER";
export type ExamStaffRoleFilter = "ALL" | ExamStaffRole;
export type UserStatusFilter = "ALL" | "ACTIVE" | "SUSPENDED";
export type UserListSort = "CREATED_AT" | "FULL_NAME" | "EMAIL";
export type UserListDirection = "ASC" | "DESC";

export interface ExamStaffQuery {
  page: number;
  size: number;
  search?: string;
  role?: ExamStaffRoleFilter;
  status?: UserStatusFilter;
  sort?: UserListSort;
  direction?: UserListDirection;
}

export type ExamStaffPage = PagedResult<UserResponse>;

/**
 * Matches iam's real `CreateUserRequest` record exactly. There is no credential field: the API generates the
 * username and a temporary password and e-mails both to `email`.
 */
export interface CreateUserRequest {
  email: string;
  fullName: string;
  roles: string[];
  tenantId: string | null;
  studentCode?: string | null;
  className?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
}

/** Matches iam's real `ResetPasswordRequest` record exactly. */
export interface ResetPasswordRequest {
  newPassword: string;
}

export interface UpdateStudentProfileRequest {
  fullName: string;
  email: string;
  phone: string;
  dateOfBirth: string | null;
}

/** One-time result from the server-generated credential rotation endpoint. */
export interface GeneratedCredentialsResponse {
  publicId: string;
  username: string;
  email: string | null;
  fullName: string | null;
  temporaryPassword: string;
  emailQueued: boolean;
}

/** Matches iam's real `BulkCreateUserRow` record exactly (one Excel roster row). */
export interface BulkCreateUserRow {
  email?: string | null;
  fullName?: string | null;
  studentCode?: string | null;
  className?: string | null;
  phone?: string | null;
  dateOfBirth?: string | null;
}

/** Matches iam's real `BulkCreateUsersRequest` record exactly. */
export interface BulkCreateUsersRequest {
  rows: BulkCreateUserRow[];
  tenantId: string | null;
  /** E-mail each created Student their username and temporary password after the roster is saved. */
  sendCredentialsEmail?: boolean;
}

/** Machine code of a rejected roster; the error `details` is a {@link RosterRowError} list. */
export const ROSTER_VALIDATION_FAILED = "ROSTER_VALIDATION_FAILED";

/** One broken field of a rejected roster; `rowIndex` is 0-based in the request's `rows`. */
export interface RosterRowError {
  rowIndex: number;
  field: string;
  code: string;
}

/** Matches iam's real `BulkCreateUsersResponse` record exactly. */
export interface BulkCreateUsersResponse {
  created: {
    publicId: string;
    username: string;
    email: string | null;
    fullName: string | null;
    generatedPassword: string;
  }[];
  skipped: {
    rowIndex: number;
    email: string | null;
    reason: string;
  }[];
}

export type PlatformAssignableRole = "PLATFORM_MANAGER" | "ACADEMIC_MANAGER" | "ACADEMIC_STAFF";

export interface PlatformUserCreateRequest {
  email: string;
  fullName: string;
  /** Optional for backwards compatibility; the server generates one when omitted. */
  password?: string;
  roles: PlatformAssignableRole[];
}

export interface PlatformUserRoleUpdateRequest {
  roles: PlatformAssignableRole[];
}

export interface UpdatePlatformUserProfileRequest {
  fullName: string;
  phone?: string | null;
  dateOfBirth?: string | null;
}

export interface PlatformUserListParams {
  page?: number;
  size?: number;
  search?: string;
  role?: PlatformAssignableRole | "PLATFORM_ADMIN" | "PLATFORM_AUTHOR";
  status?: "ACTIVE" | "SUSPENDED";
  includeArchived?: boolean;
}

export type PlatformUserPage = PagedResult<UserResponse>;
