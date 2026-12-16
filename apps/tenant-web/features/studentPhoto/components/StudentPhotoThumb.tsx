"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { PencilIcon } from "@pte/ui";
import { fillName, useStudentPhotoText } from "../hooks/useStudentPhotoText";
import { StudentPhotoViewer } from "./StudentPhotoViewer";

const SIZE_CLASS = {
  md: "h-11 w-11 text-sm",
  lg: "h-16 w-16 text-xl",
} as const;

interface StudentPhotoThumbProps {
  name: string;
  thumbnailUrl: string | null | undefined;
  /** Larger rendition shown in the viewer; falls back to the thumbnail. */
  photoUrl?: string | null;
  /** Editing buttons for the viewer. When given, the avatar opens it even without a photo. */
  actions?: ReactNode;
  isDismissDisabled?: boolean;
  onClose?: () => void;
  /** `lg` is for a profile header. */
  size?: keyof typeof SIZE_CLASS;
}

/** A small round avatar that opens the full-screen photo viewer on click. */
export function StudentPhotoThumb({
  name,
  thumbnailUrl,
  photoUrl,
  actions,
  isDismissDisabled,
  onClose,
  size = "md",
}: StudentPhotoThumbProps): ReactElement {
  const text = useStudentPhotoText();
  const [open, setOpen] = useState(false);
  const editable = Boolean(actions);
  const label = fillName(thumbnailUrl ? text.enlargeLabel : text.noPhotoLabel, name);

  const face = thumbnailUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary delivery URL, not a static asset
    <img src={thumbnailUrl} alt="" className="h-full w-full rounded-full object-cover" />
  ) : (
    <span className="flex h-full w-full items-center justify-center rounded-full bg-[var(--surface-subtle)] font-medium text-[var(--ink-muted)]">
      {name.trim().charAt(0).toUpperCase() || "?"}
    </span>
  );

  if (!thumbnailUrl && !editable) {
    return (
      <span role="img" aria-label={label} className={`block shrink-0 ${SIZE_CLASS[size]}`}>
        {face}
      </span>
    );
  }

  const close = (): void => {
    setOpen(false);
    onClose?.();
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={label}
        className={`relative shrink-0 rounded-full ring-1 ring-[var(--control-border)] hover:ring-2 hover:ring-[var(--action)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action)] ${SIZE_CLASS[size]}`}
      >
        {face}
        {editable && (
          <span
            aria-hidden="true"
            className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border border-[var(--control-border)] bg-[var(--surface-card)] text-[var(--ink-secondary)]"
          >
            <PencilIcon className="h-3 w-3" />
          </span>
        )}
      </button>
      {open && (
        <StudentPhotoViewer
          name={name}
          photoUrl={photoUrl ?? thumbnailUrl}
          onClose={close}
          isDismissDisabled={isDismissDisabled}
        >
          {actions}
        </StudentPhotoViewer>
      )}
    </>
  );
}
