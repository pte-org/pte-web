"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { getUserFacingApiErrorMessage } from "@pte/api-client";
import { useToast } from "@pte/ui";
import { useAdminCopy } from "@/features/i18n/adminCopy";
import {
  useApproveQuestion,
  useArchiveQuestion,
  useSubmitQuestionApproval,
} from "@/features/questionbank/api";
import type { Question } from "@/features/questionbank/types";
import { SCORE_TEMPLATE_QUERY_KEY } from "@/features/scoretemplate/constants";
import { EXAM_STUDIO_TEXT } from "../constants";
import { actionFor, moveVerdict, type KanbanActor, type KanbanColumn } from "../kanbanTransitions";

interface KanbanMoves {
  move: (question: Question, target: KanbanColumn) => void;
  /** The question whose move is in flight, so only its card waits; null when none is. */
  movingId: string | null;
}

/** Moving a card is one API call; the board refreshes from the question list, the coverage from here. */
export function useKanbanMoves(templatePublicId: string, actor: KanbanActor): KanbanMoves {
  const text = useAdminCopy(EXAM_STUDIO_TEXT);
  const { showToast } = useToast();
  const queryClient = useQueryClient();
  const submit = useSubmitQuestionApproval();
  const approve = useApproveQuestion();
  const archive = useArchiveQuestion();
  const [movingId, setMovingId] = useState<string | null>(null);

  const move: KanbanMoves["move"] = (question, target) => {
    const action = actionFor(question, target);
    if (action === null) {
      if (target !== "draft") showToast(text.MOVE_NOT_ALLOWED, { tone: "error" });
      return;
    }
    const verdict = moveVerdict(question, target, actor);
    if (verdict !== "allowed") {
      showToast(verdict === "needs-reviewer" ? text.MOVE_NEEDS_REVIEWER : text.MOVE_NOT_OWNER, { tone: "error" });
      return;
    }
    const mutation = { submit, approve, archive }[action];
    setMovingId(question.id);
    mutation.mutate(question.id, {
      onSettled: () => setMovingId((current) => (current === question.id ? null : current)),
      onSuccess: () => {
        showToast(text.MOVE_DONE, { tone: "success" });
        // Approving or archiving changes how many questions a template can draw.
        void queryClient.invalidateQueries({
          queryKey: [...SCORE_TEMPLATE_QUERY_KEY, templatePublicId, "feasibility"],
        });
      },
      // The server says why, e.g. an exam question still needs its CEFR level; a bare "could not update" does not.
      onError: (error) => showToast(getUserFacingApiErrorMessage(error, text.ACTION_ERROR), { tone: "error" }),
    });
  };

  return { move, movingId };
}
