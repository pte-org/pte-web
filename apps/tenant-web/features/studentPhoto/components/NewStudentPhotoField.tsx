"use client";

import { useEffect, useRef, useState, type ChangeEvent, type ReactElement } from "react";
import { UploadIcon } from "@pte/ui";
import { STUDENT_PHOTO_ACCEPT_ATTRIBUTE } from "../constants";
import { useStudentPhotoText } from "../hooks/useStudentPhotoText";
import { photoFileError } from "../utils";

interface NewStudentPhotoFieldProps {
  file: File | null;
  onChange: (file: File | null) => void;
}

const LINK_BUTTON = "text-sm font-medium hover:underline focus-visible:underline";

/** The optional photo of a student who does not exist yet: it is only previewed here, not uploaded. */
export function NewStudentPhotoField({ file, onChange }: NewStudentPhotoFieldProps): ReactElement {
  const text = useStudentPhotoText();
  const fileInput = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [preview, setPreview] = useState<{ file: File; url: string } | null>(null);
  // A preview of an earlier file is never shown for the current one.
  const previewUrl = file && preview?.file === file ? preview.url : null;

  useEffect(() => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setPreview({ file, url: String(reader.result) });
    reader.readAsDataURL(file);
    return () => reader.abort();
  }, [file]);

  const onFileChosen = (event: ChangeEvent<HTMLInputElement>): void => {
    const chosen = event.target.files?.[0];
    event.target.value = "";
    if (!chosen) return;
    const invalid = photoFileError(chosen, text);
    setError(invalid);
    if (!invalid) onChange(chosen);
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <input
        ref={fileInput}
        type="file"
        accept={STUDENT_PHOTO_ACCEPT_ATTRIBUTE}
        className="hidden"
        onChange={onFileChosen}
        aria-label={text.upload}
      />
      <button
        type="button"
        onClick={() => fileInput.current?.click()}
        aria-label={file ? text.change : text.upload}
        className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border border-dashed border-[var(--control-border)] bg-[var(--surface-subtle)] text-[var(--ink-muted)] hover:border-[var(--action)] hover:text-[var(--action)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action)]"
      >
        {previewUrl ? (
          // eslint-disable-next-line @next/next/no-img-element -- a local data URL preview
          <img src={previewUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <UploadIcon className="h-7 w-7" />
        )}
      </button>
      {file ? (
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className={`${LINK_BUTTON} text-[var(--action)]`}
          >
            {text.change}
          </button>
          <button
            type="button"
            onClick={() => {
              setError(null);
              onChange(null);
            }}
            className={`${LINK_BUTTON} text-[var(--blush-action)]`}
          >
            {text.clear}
          </button>
        </div>
      ) : (
        <p className="text-xs text-[var(--ink-muted)]">{text.addOptional}</p>
      )}
      {error && (
        <p role="alert" className="text-xs text-[var(--blush-action)]">
          {error}
        </p>
      )}
    </div>
  );
}
