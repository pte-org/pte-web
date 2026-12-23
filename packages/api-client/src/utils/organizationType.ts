/** The only kinds of organization the product offers, in display order. */
export const ORGANIZATION_TYPES = ["TRAINING_CENTER", "SCHOOL", "UNIVERSITY"] as const;

export type OrganizationType = (typeof ORGANIZATION_TYPES)[number];

/**
 * The API stores the type as free text, and older rows hold other spellings ("school") and retired kinds
 * ("language-center", "CORPORATE", "other"). Every retired kind reads as a training center.
 */
export function toOrganizationType(stored: string): OrganizationType {
  const key = stored.trim().toUpperCase();
  return ORGANIZATION_TYPES.find((type) => type === key) ?? "TRAINING_CENTER";
}
