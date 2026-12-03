import type { TenantApplicationResponse } from "@pte/api-client";
import { formatApplicationAddress } from "../commercialization/components/ApplicationAddressAndAnswers";

/** What the organization screen takes from the application the organization began as. */
export interface TenantApplicationRecord {
  /** The address as it was sent with the application, on one line; null when none was given. */
  address: string | null;
  /** The application screen: an organization and its application share one public id. */
  href: string;
}

/**
 * The application record to show on the organization screen, or null when there is nothing worth showing: no
 * application could be read (an operator-created organization, or a viewer who may not read applications), or one
 * from before addresses and screening questions existed.
 */
export const applicationRecordOf = (application: TenantApplicationResponse | undefined): TenantApplicationRecord | null => {
  if (!application) return null;
  const address = formatApplicationAddress(application);
  if (!address && application.answers.length === 0) return null;
  return { address, href: `/admin/applications/${application.publicId}` };
};
