import { ORGANIZATION_TYPES, toOrganizationType, type OrganizationType } from "@pte/api-client";

export const ORGANIZATION_TYPE_LABELS: Record<OrganizationType, string> = {
  TRAINING_CENTER: "Training Center",
  SCHOOL: "School",
  UNIVERSITY: "University",
};

export const ORGANIZATION_TYPE_OPTIONS = ORGANIZATION_TYPES.map((value) => ({
  value,
  label: ORGANIZATION_TYPE_LABELS[value],
}));

/** The label for a stored organization type, whichever spelling it was saved with. */
export const organizationTypeLabel = (value: string, labels: Readonly<Record<OrganizationType, string>>): string =>
  labels[toOrganizationType(value)];
