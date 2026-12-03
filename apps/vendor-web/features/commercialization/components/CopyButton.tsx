"use client";

import { useState, type MouseEvent, type ReactElement } from "react";
import { CheckIcon, CopyIcon } from "@pte/ui";

/** A small icon button that copies a value to the clipboard and shows a tick for a moment. */
export const CopyButton = ({ value }: { value: string }): ReactElement => {
  const [copied, setCopied] = useState(false);

  const handleCopy = (event: MouseEvent): void => {
    event.stopPropagation();
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      title={copied ? "Đã sao chép" : "Sao chép"}
      className="inline-flex h-6 w-6 items-center justify-center rounded text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700"
      aria-label="Sao chép"
    >
      {copied ? (
        <CheckIcon className="h-3.5 w-3.5 stroke-[2.5] text-emerald-600" />
      ) : (
        <CopyIcon className="h-3.5 w-3.5" />
      )}
    </button>
  );
};
