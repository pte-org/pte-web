"use client";

import { useEffect, type ReactElement, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { XIcon } from "@pte/ui";
import { useStudentPhotoText } from "../hooks/useStudentPhotoText";

interface StudentPhotoViewerProps {
  name: string;
  photoUrl: string | null | undefined;
  onClose: () => void;
  /** Prevents closing while a mutation or a confirmation dialog owns the screen. */
  isDismissDisabled?: boolean;
  /** Buttons shown under the photo; none for a read-only viewer. */
  children?: ReactNode;
}

/** Full-screen dark overlay with the whole, uncropped photo. Mount it only while open. */
export function StudentPhotoViewer({
  name,
  photoUrl,
  onClose,
  isDismissDisabled = false,
  children,
}: StudentPhotoViewerProps): ReactElement {
  const text = useStudentPhotoText();

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      if (event.key === "Escape" && !isDismissDisabled) onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose, isDismissDisabled]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={name}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 overflow-y-auto bg-black/90 p-6 motion-safe:animate-pte-fade-in"
      onClick={isDismissDisabled ? undefined : onClose}
    >
      <button
        type="button"
        autoFocus
        aria-label={text.closeLabel}
        disabled={isDismissDisabled}
        onClick={onClose}
        className="absolute right-5 top-5 rounded-full bg-white/10 p-2 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
      >
        <XIcon className="h-5 w-5" />
      </button>
      <div
        className="flex flex-col items-center gap-6"
        onClick={(event) => event.stopPropagation()}
      >
        {photoUrl ? (
          // The whole photo, uncropped: identity checks need the full face, which a circle crop can cut off.
          // eslint-disable-next-line @next/next/no-img-element -- a Cloudinary delivery URL, not a static asset
          <img
            src={photoUrl}
            alt={name}
            className="block h-auto max-h-[70vh] w-auto max-w-[min(90vw,36rem)] rounded-2xl bg-white/10 object-contain shadow-2xl"
          />
        ) : (
          <div className="flex h-72 w-72 items-center justify-center rounded-full bg-white/10 sm:h-96 sm:w-96">
            <span className="text-8xl font-medium text-white/60">
              {name.trim().charAt(0).toUpperCase() || "?"}
            </span>
          </div>
        )}
        <p className="text-base font-medium text-white">{name}</p>
        {children}
      </div>
    </div>,
    document.body,
  );
}
