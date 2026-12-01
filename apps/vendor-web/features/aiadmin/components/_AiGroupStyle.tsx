import type { ReactNode } from "react";
import { BookOpenIcon, ClipboardIcon, PencilIcon } from "@pte/ui";
import type { AiFeature } from "@pte/api-client";
import { AI_FEATURE_GROUPS, type AiGroupId } from "../aiConfigConstants";

/** Each group's icon, shown on its table heading and on the edit panel of its features. */
export const GROUP_ICON: Record<AiGroupId, ReactNode> = {
  generation: <PencilIcon className="h-4 w-4" />,
  scoring: <ClipboardIcon className="h-4 w-4" />,
  learning: <BookOpenIcon className="h-4 w-4" />,
};

/** Each group's tint, from the shared palette, so the jobs are told apart at a glance. */
export const GROUP_TONE: Record<AiGroupId, string> = {
  generation: "bg-[var(--sky-tint)] text-[var(--sky-action)]",
  scoring: "bg-[var(--cream-tint)] text-[var(--cream-action)]",
  learning: "bg-[var(--mint-tint)] text-[var(--mint-action)]",
};

export const groupOf = (feature: AiFeature): AiGroupId =>
  AI_FEATURE_GROUPS.find((group) => group.rows.some((row) => row.feature === feature))?.id ?? "generation";
