import { pluralize } from "../../orgLabels/constants";

export const CLASSES_QUERY_KEY = ["classes"] as const;
export const ALL_TENANT_CLASSES_QUERY_KEY = ["allTenantClasses"] as const;

export const CLASS_STATUS_LABELS = {
  ACTIVE: "Active",
  INACTIVE: "Inactive",
  SUSPENDED: "Suspended",
} as const;


export const CLASS_STATUS_VARIANT = {
  ACTIVE: "success",
  INACTIVE: "neutral",
  SUSPENDED: "warning",
} as const;

export const CLASSES_SECTION_TEXT = {
  loadFailed: "Couldn't load classes. Please try again.",
  countLabel: (count: number, label: string) => pluralize(label.toLowerCase(), count),
  emptyInlineTitle: (label: string) => `No ${pluralize(label.toLowerCase())} in this Program yet`,
  emptyInlineDescription: (label: string) =>
    `Once a ${label.toLowerCase()} is added to this Program, it will show up here.`,
} as const;

export const CLASS_TABLE_HEADERS = {
  NAME: "Name",
  PROGRAM: "Program",
  STATUS: "Status",
  ACTIONS: "Actions",
} as const;

export const CLASSES_LIST_TEXT = {
  subtitle: (classLabel: string, programLabel: string) =>
    `Browse every ${classLabel.toLowerCase()} across all ${pluralize(programLabel.toLowerCase())} in your organization.`,
  subtitleScoped: (classLabel: string, programLabel: string) =>
    `Browse every ${classLabel.toLowerCase()} in this ${programLabel.toLowerCase()}.`,
  programFilterLabel: (programLabel: string) => `Filter by ${programLabel}`,
  programFilterAll: (programLabel: string) => `All ${pluralize(programLabel.toLowerCase())}`,
  countLabel: (count: number, classLabel: string) => pluralize(classLabel.toLowerCase(), count),
  emptyNoProgramsTitle: (programLabel: string) => `Get Started by Creating a ${programLabel}`,
  emptyNoProgramsDescription: (programLabel: string, classLabel: string) =>
    `Set up your first ${programLabel.toLowerCase()} so you can organize ${pluralize(classLabel.toLowerCase())} and start adding students.`,
  emptyNoProgramsCta: (programLabel: string) => `Create Your First ${programLabel}`,
  emptyNoClassesTitle: (classLabel: string) => `No ${classLabel.toLowerCase()} yet`,
  emptyNoClassesPickPrompt: (programLabel: string, classLabel: string) =>
    `Pick a ${programLabel.toLowerCase()} to add a ${classLabel.toLowerCase()} to:`,
  emptyNoClassesDirectCta: (programLabel: string, classLabel: string) =>
    `+ Create ${classLabel} in ${programLabel}`,
  pickProgramHeading: (classLabel: string) => `No ${pluralize(classLabel.toLowerCase())} yet`,
  pickProgramSubheading: (programLabel: string) =>
    `Each row is a ${programLabel.toLowerCase()} you can add a class to.`,
  pickProgramRowCta: "+ Add Class",
  createClassButton: "+ Create Class",
  createClassButtonTitle: "Create a Program first to add Classes to it.",
  createClassPickerLabel: (programLabel: string) => programLabel,
  createClassPickerPlaceholder: (programLabel: string) => `Select a ${programLabel.toLowerCase()}`,
  createClassNoProgramsTitle: (classLabel: string) => `No ${classLabel} yet`,
  createClassNoProgramsText: (programLabel: string) =>
    `You need at least one ${programLabel.toLowerCase()} before you can create a class.`,
} as const;

export const CLASS_ROW_ACTIONS_TEXT = {
  actions: "Actions",
  edit: "Edit",
  viewDetail: "View detail",
  assignStudents: "Assign Students",
  assignStudentsDisabledTitle:
    "Class must be Active to assign students. Activate it first from the actions menu.",
  moreOptions: (label: string) => `More options for ${label}`,
  activate: "Activate",
  deactivate: "Deactivate",
  suspend: "Suspend",
  archive: "Remove",
} as const;



export const CREATE_CLASS_ERRORS = {
  nameRequired: (label: string) => `${label} name is required.`,
  programRequired: (label: string) => `Select a ${label} first.`,
} as const;

export const CLASS_ROSTER_TEXT = {
  back: (label: string) => `Back to ${label}`,
  addButton: "Import / Assign Students",
  exportButton: "Export to Excel",
  emptyTitle: "No students assigned yet",
  emptyText: "Import a roster or assign an existing student to get started.",
  loadFailed: "Couldn't load this. Check the link and your access, then try again.",
  missingContext:
    "Missing organization/program context — go back to the list and open this from there.",
  emptyValue: "—",
} as const;



export const IMPORT_OR_ASSIGN_TEXT = {
  title: "Add Students",
  tabExisting: "Pick Existing",
  tabImport: "Import Excel",
  tabAdd: "Add Individually",
  close: "Close",
  existingLabel: "Student",
  existingPlaceholder: "Select a student",
  noExisting: "Your organization has no students yet. Use the Import Excel or Add Individually tab to create them.",
  allAssigned: "All {count} students are already assigned to a class. Use the Import Excel or Add Individually tab to add new ones.",
  assign: "Assign to Class",
  assigning: "Assigning...",
  alreadyInThisClass: "This student is already in this Class.",
  alreadyAssigned: "This student is already assigned to a Class.",
  alreadyInAnotherClass:
    "This student is already assigned to another Class. Use Transfer from that Class's roster instead.",
  importHeading: "Import Learners",
  dropPrompt: "Drag a .xlsx file here or click to choose a file",
  checkFile: "Review File",
  reviewRows: "Rows found",
  createAccounts: "Create Accounts",
  creating: "Creating accounts",
  accountsCreated: "{count} account(s) created.",
  download: "Download Credentials",
  assignAll: "Assign to Class",
  assigningAll: "Assigning",
  assignErrorTitle: "Accounts created, but assignment failed — retry assigning",
  addIndividuallyHeading: "Add One Student",
  emailLabel: "Email",
  fullNameLabel: "Full name",
  studentCodeLabel: "Student code",
  phoneLabel: "Phone",
  dobLabel: "Date of birth",
  submit: "Add Student",
  submitting: "Adding...",
} as const;

export const PENDING_CLASS_ASSIGNMENT_TEXT = {
  recoveryTitle: "Unfinished import found",
  recoveryText:
    "Accounts were created but not yet confirmed assigned to this Class. Download the credentials if you haven't, then retry assigning.",
  redownload: "Re-download Credentials",
  retryAssign: "Retry Assigning",
  dismiss: "Dismiss (I'll assign these separately)",
} as const;

export const ADD_STUDENT_ERRORS = {
  emailRequired: "Email is required.",
  emailInvalid: "Enter a valid email address.",
  fullNameRequired: "Full name is required.",
} as const;







