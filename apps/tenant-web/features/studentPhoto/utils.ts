import {
  STUDENT_PHOTO_ACCEPTED_TYPES,
  STUDENT_PHOTO_MAX_BYTES,
  type StudentPhotoText,
} from "./constants";

/** Fast feedback only: the server and Cloudinary enforce the real format and size rules. */
export function photoFileError(file: File, text: StudentPhotoText): string | null {
  if (!(STUDENT_PHOTO_ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
    return text.invalidType;
  }
  return file.size > STUDENT_PHOTO_MAX_BYTES ? text.tooLarge : null;
}

/**
 * Creates the account, then attaches the chosen photo to it. A failed photo keeps the account; both failures are
 * shown from the mutations' own error state, so nothing is rethrown here.
 */
export async function createThenAttachPhoto<T extends { created: { publicId: string }[] }>(
  create: () => Promise<T>,
  onCreated: (response: T) => void,
  attach: ((publicId: string) => Promise<unknown>) | null,
): Promise<void> {
  let response: T;
  try {
    response = await create();
  } catch {
    return;
  }
  onCreated(response);
  const publicId = response.created[0]?.publicId;
  if (!publicId || !attach) return;
  try {
    await attach(publicId);
  } catch {
    // Surfaced by the upload mutation.
  }
}
