export const STUDENT_PHOTO_MAX_BYTES = 5 * 1024 * 1024;
export const STUDENT_PHOTO_ACCEPTED_TYPES = ["image/jpeg", "image/png"] as const;
export const STUDENT_PHOTO_ACCEPT_ATTRIBUTE = STUDENT_PHOTO_ACCEPTED_TYPES.join(",");

/** English defaults; Vietnamese lives in the shared dictionary under `tenant.studentPhoto.<key>`. */
export const STUDENT_PHOTO_TEXT = {
  columnHeader: "Photo",
  upload: "Upload photo",
  replace: "Replace photo",
  remove: "Remove photo",
  uploading: "Uploading...",
  enlargeLabel: "View photo of {name}",
  noPhotoLabel: "No photo for {name}",
  closeLabel: "Close",
  filterLabel: "Photo",
  filterAll: "All photos",
  filterHas: "Has photo",
  filterMissing: "Missing photo",
  invalidType: "Choose a JPG or PNG image.",
  tooLarge: "The photo must be 5 MB or smaller.",
  removeTitle: "Remove student photo",
  removeDescription:
    "Remove the photo of {name}? They cannot be assigned to an exam until a new photo is uploaded.",
  removeConfirm: "Remove photo",
  cancel: "Cancel",
  addOptional: "Add photo (optional)",
  change: "Change photo",
  clear: "Remove",
  uploadFailedAfterCreate:
    "The student was created, but the photo did not upload. Upload it again from their avatar in the table.",
} as const;

export type StudentPhotoText = { [K in keyof typeof STUDENT_PHOTO_TEXT]: string };
