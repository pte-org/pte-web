"use client";

import { useEffect, useRef } from "react";
import { useToast, type ToastTone } from "./Toast";

/**
 * Shows `message` as a toast each time `trigger` changes to a new truthy value — a mutation's `error`, a failed
 * action's message, a success flag. A value already present when the component mounts (a dialog reopened over an
 * old error) is not shown again, so the toast reports what just happened rather than what the screen still holds.
 */
export function useToastOnChange(
  trigger: unknown,
  message: string | null | undefined,
  tone: ToastTone,
  title?: string,
): void {
  const { showToast } = useToast();
  const lastTrigger = useRef(trigger);

  useEffect(() => {
    if (Object.is(trigger, lastTrigger.current)) return;
    lastTrigger.current = trigger;
    if (trigger && message) showToast(message, { tone, title });
  }, [trigger, message, tone, title, showToast]);
}
