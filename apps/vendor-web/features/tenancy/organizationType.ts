/**
 * Every kind of organization either screen can meet: the values the public registration form sends (lowercase, with
 * a hyphen) and the values the operator's own create form sends (uppercase, with an underscore). Both spellings map to
 * one label, so an organization reads the same wherever it is shown.
 */
export const ORGANIZATION_TYPE_LABELS = {
  school: "School",
  university: "University",
  "language-center": "Language center",
  "training-center": "Training Center",
  corporate: "Corporate",
  other: "Other",
} as const;

/** "TRAINING_CENTER" and "training-center" are the same kind. */
const organizationTypeKey = (value: string): string => value.trim().toLowerCase().replace(/_/g, "-");

/** The label for a kind of organization, or the value itself when it is not one of the known kinds. */
export const organizationTypeLabel = (value: string, labels: Readonly<Record<string, string>>): string =>
  labels[organizationTypeKey(value)] ?? value;
