"use client";

import { useRef, useState, type ChangeEvent, type ReactElement } from "react";
import type { StudentRosterRow } from "@pte/api-client";
import { ConfirmDialog } from "@pte/ui";
import { errorMessage } from "@/features/examoperations/errorMessage";
import { useRemoveStudentPhoto, useUploadStudentPhoto } from "@/features/studentSearch/api";
import {
  STUDENT_PHOTO_ACCEPT_ATTRIBUTE,
  STUDENT_PHOTO_ACCEPTED_TYPES,
  STUDENT_PHOTO_MAX_BYTES,
} from "../constants";
import { fillName, useStudentPhotoText } from "../hooks/useStudentPhotoText";
import { StudentPhotoThumb } from "./StudentPhotoThumb";

const VIEWER_BUTTON =
  "rounded-full bg-white/15 px-8 py-3 text-sm font-medium hover:bg-white/25 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

interface StudentPhotoCellProps {
  row: StudentRosterRow;
}

/** One roster row's avatar; clicking it opens the viewer with upload / replace / remove. */
export function StudentPhotoCell({ row }: StudentPhotoCellProps): ReactElement {
  const text = useStudentPhotoText();
  const fileInput = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const upload = useUploadStudentPhoto();
  const remove = useRemoveStudentPhoto();

  const onFileChosen = (event: ChangeEvent<HTMLInputElement>): void => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    // Fast feedback only: the server and Cloudinary enforce the real format and size rules.
    if (!(STUDENT_PHOTO_ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
      setLocalError(text.invalidType);
      return;
    }
    if (file.size > STUDENT_PHOTO_MAX_BYTES) {
      setLocalError(text.tooLarge);
      return;
    }
    setLocalError(null);
    upload.mutate({ publicId: row.studentPublicId, file });
  };

  const error = localError ?? errorMessage(upload.error ?? remove.error);
  const busy = upload.isPending || remove.isPending;

  const clearErrors = (): void => {
    setLocalError(null);
    upload.reset();
    remove.reset();
  };

  const actions = (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-3">
        <button
          type="button"
          disabled={busy}
          onClick={() => fileInput.current?.click()}
          className={`${VIEWER_BUTTON} text-white`}
        >
          {upload.isPending ? text.uploading : row.hasPhoto ? text.replace : text.upload}
        </button>
        {row.hasPhoto && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setConfirmRemove(true)}
            className={`${VIEWER_BUTTON} text-red-300`}
          >
            {text.remove}
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="max-w-sm text-center text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );

  return (
    <div className="flex items-center gap-3">
      <input
        ref={fileInput}
        type="file"
        accept={STUDENT_PHOTO_ACCEPT_ATTRIBUTE}
        className="hidden"
        onChange={onFileChosen}
        aria-label={text.upload}
      />
      <StudentPhotoThumb
        name={row.fullName}
        thumbnailUrl={row.photoThumbnailUrl}
        photoUrl={row.photoUrl}
        actions={actions}
        isDismissDisabled={busy || confirmRemove}
        onClose={clearErrors}
      />
      <ConfirmDialog
        open={confirmRemove}
        title={text.removeTitle}
        description={fillName(text.removeDescription, row.fullName)}
        confirmLabel={text.removeConfirm}
        cancelLabel={text.cancel}
        tone="danger"
        isConfirming={remove.isPending}
        onClose={() => setConfirmRemove(false)}
        onConfirm={() =>
          remove.mutate(row.studentPublicId, { onSettled: () => setConfirmRemove(false) })
        }
      />
    </div>
  );
}
