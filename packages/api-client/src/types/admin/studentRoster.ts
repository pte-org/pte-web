/** Matches admin's paged student-roster response row. */
export interface StudentRosterRow {
  studentPublicId: string;
  email: string;
  fullName: string;
  studentCode: string | null;
  phone: string | null;
  status: "ACTIVE" | "SUSPENDED";
  createdAt: string;
  programPublicId: string | null;
  programName: string | null;
  classPublicId: string | null;
  className: string | null;
  username: string;
  mustChangePassword: boolean;
  hasPhoto: boolean;
  /** Small face-centred crop for the list; null when there is no photo. */
  photoThumbnailUrl: string | null;
  photoUrl: string | null;
}

export type StudentRosterAssignmentStatus = "ALL" | "ASSIGNED" | "UNASSIGNED";
export type StudentRosterPhotoStatus = "ALL" | "HAS" | "MISSING";
export type StudentRosterSort = "CREATED_AT" | "FULL_NAME" | "STUDENT_CODE";
export type StudentRosterDirection = "ASC" | "DESC";

export interface StudentRosterQuery {
  page: number;
  size: number;
  search?: string;
  programPublicId?: string;
  classPublicId?: string;
  status?: "ALL" | "ACTIVE" | "SUSPENDED";
  assignmentStatus?: StudentRosterAssignmentStatus;
  photoStatus?: StudentRosterPhotoStatus;
  sort?: StudentRosterSort;
  direction?: StudentRosterDirection;
}
