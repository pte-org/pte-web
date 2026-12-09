export type TenantStatus = "active" | "expiring" | "expired" | "suspended";

export type TenantPlan = string;

/**
 * Display model for the dashboard/tenancy screens. Only `id`, `code`, `name`,
 * `organizationType`, `status`, `plan`, and `seatsTotal` are backed by the
 * real admin service (`TenantResponse` has `publicId, code, name,
 * organizationType, status, packageName, studentLimit`). `slug` is a
 * client-only display convenience derived from `name`, never round-tripped.
 * `contactEmail` and `location` come from the organization profile;
 * `activatedAt`/`expiresAt` come from the tenant's current subscription (only
 * `useTenant` loads it). `seatsUsed` is real only on the single-organization
 * read (list rows report 0); `lastActiveLabel` has no backend source.
 */
export interface Tenant {
  id: string;
  code: string;
  name: string;
  slug: string;
  organizationType: string;
  taxCode: string | null;
  contactEmail: string | null;
  status: TenantStatus;
  suspendedUntil: string | null;
  seatsUsed: number;
  seatsTotal: number;
  plan: TenantPlan;
  location: string | null;
  /** Start/end of the current subscription; null until a subscription is known (the list view never loads it). */
  activatedAt: string | null;
  expiresAt: string | null;
  lastActiveLabel: string;
  logoUrl: string | null;
  primaryColor: string | null;
}

export interface SystemHealth {
  apiErrorRate: string;
  aiQueueDepth: number;
  deliveryErrors: number;
  operational: boolean;
}

export type TenantStatusFilter = TenantStatus | "all";

export interface TenantFilter {
  query: string;
  status: TenantStatusFilter;
  plan: TenantPlan | "all";
  organizationType: string | "all";
}

/**
 * Raw form values for creating a tenant — one field per real
 * `DirectOnboardRequest` field, nothing else (the backend has no
 * slug/location/contact/contract-date fields to receive them).
 */
export interface CreateTenantInput {
  code: string;
  name: string;
  organizationType: string;
  taxCode: string;
  /** Receives the first host account; the student limit and packages are not set here. */
  hostEmail: string;
}

/** Per-field validation messages; a field is absent when it is valid. */
export type CreateTenantErrors = Partial<Record<keyof CreateTenantInput, string>>;

/** Raw form values for the branding editor — empty string means "unset". */
export interface BrandingInput {
  logoUrl: string;
  primaryColor: string;
}

export type LoginAccountStatus = "active" | "suspended";

/** The Host's HOST_ADMIN login account for a Tenant — matches iam's `UserResponse`. */
export interface LoginAccount {
  id: string;
  username: string;
  email: string;
  fullName: string;
  tenantId: string | null;
  status: LoginAccountStatus;
  roles: string[];
  studentCode: string | null;
  className: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  mustChangePassword: boolean;
}

export interface LoginAccountLookup {
  account: LoginAccount | null;
  ambiguous: boolean;
  candidateCount: number;
}

export interface CreateLoginAccountInput {
  email: string;
  fullName: string;
}

export type CreateLoginAccountErrors = Partial<Record<keyof CreateLoginAccountInput, string>>;

export interface ResetPasswordInput {
  newPassword: string;
}

export type ResetPasswordErrors = Partial<Record<keyof ResetPasswordInput, string>>;
