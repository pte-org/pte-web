export const MY_ORGANIZATIONS_QUERY_KEY = ["myOrganizations"] as const;
export const PROGRAMS_QUERY_KEY = ["programs"] as const;
export const PROGRAM_QUERY_KEY = ["program"] as const;

export const PROGRAM_STATUS_LABELS = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
} as const;


export const PROGRAM_STATUS_VARIANT = {
  ACTIVE: "success",
  INACTIVE: "neutral",
  SUSPENDED: "warning",
} as const;

export const PROGRAMS_TEXT = {
  subtitle: (label: string) => `Manage your organization's ${label.toLowerCase()}.`,
  emptyDate: "…",
  addButton: "Create Program",
  emptyTitle: (label: string) => `No ${label} yet`,
  emptyText: (label: string) => `Create your first ${label.toLowerCase()} to start adding classes.`,
  organizationLabel: "Organization",
  organizationPlaceholder: "Select an organization",
  viewDetails: "View Details",
  createSuccess: (label: string) => `${label} created successfully.`,
} as const;

export const PROGRAM_TABLE_HEADERS = {
  NAME: "Name",
  STATUS: "Status",
  DATES: "Dates",
  ACTIONS: "Actions",
} as const;


export const CREATE_PROGRAM_ERRORS = {
  nameRequired: (label: string) => `${label} name is required.`,
  endDateBeforeStartDate: "End date must be on or after the start date.",
} as const;

export const EMPTY_CREATE_PROGRAM = {
  name: "",
  description: "",
  startDate: "",
  endDate: "",
} as const;



