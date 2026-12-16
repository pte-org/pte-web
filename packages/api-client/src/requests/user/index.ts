import type { ApiClient, PagedResult } from "../../client/client";
import type {
  BulkCreateUsersRequest,
  BulkCreateUsersResponse,
  CreateUserRequest,
  ExamStaffPage,
  ExamStaffQuery,
  GeneratedCredentialsResponse,
  ResetPasswordRequest,
  UserDirectoryEntryResponse,
  UserResponse,
  PlatformUserCreateRequest,
  PlatformUserPage,
  PlatformUserRoleUpdateRequest,
  PlatformUserListParams,
  UpdatePlatformUserProfileRequest,
  UpdateStudentProfileRequest,
} from "../../types/user";

export const USER_ENDPOINTS = {
  users: "/api/v1/users",
  directory: "/api/v1/users/directory",
  bulk: "/api/v1/users/bulk",
  byTenant: (tenantPublicId: string) => `/api/v1/users/by-tenant/${tenantPublicId}`,
  resetPassword: (publicId: string) => `/api/v1/users/${publicId}/reset-password`,
  sendCredentialsEmail: (publicId: string) => `/api/v1/users/${publicId}/credentials/send-email`,
  generateCredentials: (publicId: string) => `/api/v1/users/${publicId}/credentials/generate`,
  status: (publicId: string) => `/api/v1/users/${publicId}/status`,
  photo: (publicId: string) => `/api/v1/users/${publicId}/photo`,
} as const;

export const PLATFORM_USER_ENDPOINTS = {
  users: "/api/v1/platform-users",
  user: (publicId: string) => `/api/v1/platform-users/${encodeURIComponent(publicId)}`,
  roles: (publicId: string) => `/api/v1/platform-users/${encodeURIComponent(publicId)}/roles`,
  resetPassword: (publicId: string) =>
    `/api/v1/platform-users/${encodeURIComponent(publicId)}/reset-password`,
  status: (publicId: string) =>
    `/api/v1/platform-users/${encodeURIComponent(publicId)}/status`,
} as const;

export function createUser(client: ApiClient, payload: CreateUserRequest): Promise<UserResponse> {
  return client.request<UserResponse>(USER_ENDPOINTS.users, {
    method: "POST",
    body: payload,
  });
}

export function bulkCreateUsers(
  client: ApiClient,
  payload: BulkCreateUsersRequest,
): Promise<BulkCreateUsersResponse> {
  return client.request<BulkCreateUsersResponse>(USER_ENDPOINTS.bulk, {
    method: "POST",
    body: payload,
  });
}

/**
 * Caller-tenant-scoped (`GET /users` → `UserService.listByTenant`, reads
 * the caller's own JWT tenant claim) — NOT `listUsersByTenant`
 * (`GET /users/by-tenant/{tenantId}`) below, which is `PLATFORM_ADMIN`-only
 * and would 403 for a `HOST_ADMIN` caller. Use this one for any
 * Host-facing "list my tenant's users" need.
 */
export function listUsers(client: ApiClient): Promise<UserResponse[]> {
  return client.request<UserResponse[]>(USER_ENDPOINTS.users);
}

/**
 * Every user in the caller's tenant (publicId + fullName only), unfiltered by the
 * manageable-roles rule `listUsers` applies — use this to resolve a display name
 * (e.g. an Audit Log actor) for ANY tenant user, including HOST_ADMIN accounts that
 * `listUsers` omits entirely.
 */
export function listUserDirectory(client: ApiClient): Promise<UserDirectoryEntryResponse[]> {
  return client.request<UserDirectoryEntryResponse[]>(USER_ENDPOINTS.directory);
}

export function listExamStaff(client: ApiClient, query: ExamStaffQuery): Promise<ExamStaffPage> {
  const params = new URLSearchParams({
    page: String(query.page),
    size: String(query.size),
    role: query.role ?? "ALL",
    status: query.status ?? "ALL",
    sort: query.sort ?? "CREATED_AT",
    direction: query.direction ?? "DESC",
  });
  if (query.search?.trim()) {
    params.set("search", query.search.trim());
  }
  return client.request<PagedResult<UserResponse>>(`${USER_ENDPOINTS.users}/exam-staff?${params}`);
}

/** Reads every bounded server page for a caller who needs the complete staff selector. */
export async function listAllExamStaff(
  client: ApiClient,
  query: Omit<ExamStaffQuery, "page">,
): Promise<UserResponse[]> {
  const firstPage = await listExamStaff(client, { ...query, page: 0 });
  const users = [...firstPage.data];
  for (let page = 1; page < firstPage.meta.totalPages; page += 1) {
    const result = await listExamStaff(client, { ...query, page });
    users.push(...result.data);
  }
  return users;
}

/** Platform-admin-only — see `listUsers` above for the Host-facing equivalent. */
export function listUsersByTenant(
  client: ApiClient,
  tenantPublicId: string,
): Promise<UserResponse[]> {
  return client.request<UserResponse[]>(USER_ENDPOINTS.byTenant(tenantPublicId));
}

export function resetPassword(
  client: ApiClient,
  publicId: string,
  payload: ResetPasswordRequest,
): Promise<UserResponse> {
  return client.request<UserResponse>(USER_ENDPOINTS.resetPassword(publicId), {
    method: "POST",
    body: payload,
  });
}

/** Rotates the password server-side and queues a one-time credential email. */
export function sendCredentialsEmail(
  client: ApiClient,
  publicId: string,
): Promise<GeneratedCredentialsResponse> {
  return client.request<GeneratedCredentialsResponse>(
    USER_ENDPOINTS.sendCredentialsEmail(publicId),
    {
      method: "POST",
    },
  );
}

/** Rotates a Student password for Host verification without sending email. */
export function generateStudentCredentials(
  client: ApiClient,
  publicId: string,
): Promise<GeneratedCredentialsResponse> {
  return client.request<GeneratedCredentialsResponse>(
    USER_ENDPOINTS.generateCredentials(publicId),
    {
      method: "POST",
    },
  );
}

/** Binds a finished student-photo upload to a student, replacing any previous photo. Host only. */
export function setStudentPhoto(
  client: ApiClient,
  publicId: string,
  mediaPublicId: string,
): Promise<UserResponse> {
  return client.request<UserResponse>(USER_ENDPOINTS.photo(publicId), {
    method: "PUT",
    body: { mediaPublicId },
  });
}

/** Removes the photo; refused with `PHOTO_IN_USE` while the student is in an unfinished exam. */
export function removeStudentPhoto(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(USER_ENDPOINTS.photo(publicId), { method: "DELETE" });
}

export function suspendUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(USER_ENDPOINTS.status(publicId), { method: "PATCH", body: { action: "SUSPEND" }, });
}

export function reactivateUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(USER_ENDPOINTS.status(publicId), { method: "PATCH", body: { action: "REACTIVATE" }, });
}

export function updateStudentProfile(
  client: ApiClient,
  publicId: string,
  payload: UpdateStudentProfileRequest,
): Promise<UserResponse> {
  return client.request<UserResponse>(`${USER_ENDPOINTS.users}/${encodeURIComponent(publicId)}`, {
    method: "PATCH",
    body: payload,
  });
}

export function listPlatformUsers(
  client: ApiClient,
  params: PlatformUserListParams = {},
): Promise<PlatformUserPage> {
  const query = new URLSearchParams({
    page: String(params.page ?? 0),
    size: String(params.size ?? 20),
  });
  if (params.search?.trim()) query.set("search", params.search.trim());
  if (params.role) query.set("role", params.role);
  if (params.status) query.set("status", params.status);
  if (params.includeArchived) query.set("includeArchived", "true");
  return client.request<PlatformUserPage>(`${PLATFORM_USER_ENDPOINTS.users}?${query.toString()}`);
}

export function getPlatformUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.user(publicId));
}

export function createPlatformUser(
  client: ApiClient,
  payload: PlatformUserCreateRequest,
): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.users, {
    method: "POST",
    body: payload,
  });
}

export function updatePlatformUserRoles(
  client: ApiClient,
  publicId: string,
  payload: PlatformUserRoleUpdateRequest,
): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.roles(publicId), {
    method: "PATCH",
    body: payload,
  });
}

export function suspendPlatformUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.status(publicId), {
    method: "PATCH", body: { action: "SUSPEND" },
  });
}

export function reactivatePlatformUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.status(publicId), {
    method: "PATCH", body: { action: "REACTIVATE" },
  });
}

export function updatePlatformUserProfile(
  client: ApiClient,
  publicId: string,
  payload: UpdatePlatformUserProfileRequest,
): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.user(publicId), {
    method: "PATCH",
    body: payload,
  });
}

export function resetPlatformUserPassword(
  client: ApiClient,
  publicId: string,
): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.resetPassword(publicId), {
    method: "POST",
  });
}

export function archivePlatformUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.status(publicId), {
    method: "PATCH", body: { action: "ARCHIVE" },
  });
}

export function restorePlatformUser(client: ApiClient, publicId: string): Promise<UserResponse> {
  return client.request<UserResponse>(PLATFORM_USER_ENDPOINTS.status(publicId), {
    method: "PATCH", body: { action: "RESTORE" },
  });
}
