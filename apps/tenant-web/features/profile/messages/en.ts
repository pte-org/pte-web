export const STAFF_PROFILE_EN = {
  profileFullName: "Full name",
  profileEmail: "Email",
  profileRoles: "Roles",
  profileStatus: "Status",
  profileOrganization: "Organization",
  profileLoading: "Loading profile…",
  profileErrorTitle: "Could not load profile",
  profileErrorDescription:
    "Try refreshing the page. If the problem persists, contact your host admin.",
  profileEmptyName: "(no name set)",
  profileEmptyOrganization: "(no organization)",
  profileEmptyRoles: "—",
  profileRetry: "Retry",
  accountRoleHostAdmin: "Host admin",
  accountRoleAcademicManager: "Academic manager",
  accountRoleAcademicStaff: "Academic staff",
  accountRoleProctor: "Proctor",
  accountRoleExaminer: "Examiner",
  accountRoleStudent: "Student",
  accountStatusActive: "Active",
  accountStatusSuspended: "Suspended",
};

export type StaffProfileMessages = Record<keyof typeof STAFF_PROFILE_EN, string>;
