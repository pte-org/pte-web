"use client";

import { useRef, useState, type ChangeEvent, type ReactElement } from "react";
import { ConfirmDialog, useToastOnChange } from "@pte/ui";
import { errorMessage } from "@/features/examoperations/errorMessage";
import { useRemoveStudentPhoto, useUploadStudentPhoto } from "@/features/studentSearch/api";
import { STUDENT_PHOTO_ACCEPT_ATTRIBUTE } from "../constants";
import { fillName, useStudentPhotoText } from "../hooks/useStudentPhotoText";
import { photoFileError } from "../utils";
import { StudentPhotoThumb } from "./StudentPhotoThumb";

const VIEWER_BUTTON =
  "rounded-full bg-white/15 px-8 py-3 text-sm font-medium hover:bg-white/25 disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

/** What the editor needs; both the roster row and the student detail satisfy it. */
export interface StudentPhotoSubject {
  studentPublicId: string;
  fullName: string;
  hasPhoto: boolean;
  photoThumbnailUrl: string | null;
  photoUrl: string | null;
}

interface StudentPhotoEditorProps {
  student: StudentPhotoSubject;
  size?: "md" | "lg";
}

/** A student's avatar; clicking it opens the viewer with upload / replace / remove. */
export function StudentPhotoEditor({ student, size }: StudentPhotoEditorProps): ReactElement {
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
    const invalid = photoFileError(file, text);
    setLocalError(invalid);
    if (invalid) return;
    upload.mutate({ publicId: student.studentPublicId, file });
  };

  // A rejected file is explained beside the picture; a failed upload or removal is reported as a toast.
  const error = localError;
  useToastOnChange(upload.error ?? remove.error, errorMessage(upload.error ?? remove.error), "error");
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
          {upload.isPending ? text.uploading : student.hasPhoto ? text.replace : text.upload}
        </button>
        {student.hasPhoto && (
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
        name={student.fullName}
        size={size}
        thumbnailUrl={student.photoThumbnailUrl}
        photoUrl={student.photoUrl}
        actions={actions}
        isDismissDisabled={busy || confirmRemove}
        onClose={clearErrors}
      />
      <ConfirmDialog
        open={confirmRemove}
        title={text.removeTitle}
        description={fillName(text.removeDescription, student.fullName)}
        confirmLabel={text.removeConfirm}
        cancelLabel={text.cancel}
        tone="danger"
        isConfirming={remove.isPending}
        onClose={() => setConfirmRemove(false)}
        onConfirm={() =>
          remove.mutate(student.studentPublicId, { onSettled: () => setConfirmRemove(false) })
        }
      />
    </div>
  );
}
