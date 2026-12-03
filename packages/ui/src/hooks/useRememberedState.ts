"use client";

import { useCallback, useEffect, useState } from "react";

const STORAGE_PREFIX = "remembered:";

const storageKey = (name: string): string => `${STORAGE_PREFIX}${window.location.pathname}:${name}`;

function read(name: string): string | null {
  try {
    return window.sessionStorage.getItem(storageKey(name));
  } catch {
    // Storage can be blocked (private mode, policy); the screen then simply forgets, as it did before.
    return null;
  }
}

function write(name: string, value: string): void {
  try {
    window.sessionStorage.setItem(storageKey(name), value);
  } catch {
    // See `read`.
  }
}

/**
 * Like `useRememberedState`, for several pieces of state the caller already holds: the remembered snapshot is handed
 * to `restore` once, and every later change is written back. Without a `name` nothing is read or written.
 *
 * `restore` receives whatever was parsed from storage, so it has to check each value before using it. `snapshot` must
 * keep its identity until one of its values changes.
 */
export function useRememberedSnapshot<T extends object>(
  name: string | undefined,
  snapshot: T,
  restore: (saved: Partial<T>) => void,
): void {
  // Writing waits until the stored snapshot was applied; otherwise the first render's defaults would replace it.
  const [restoredName, setRestoredName] = useState<string>();

  useEffect(() => {
    if (!name) return;
    const saved = parseObject(read(name));
    if (saved) restore(saved as Partial<T>);
    setRestoredName(name);
    // `restore` is a new function on every render; only another `name` means there is something else to restore.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  useEffect(() => {
    if (name && restoredName === name) write(name, JSON.stringify(snapshot));
  }, [name, restoredName, snapshot]);
}

function parseObject(text: string | null): object | null {
  if (text === null) return null;
  try {
    const value: unknown = JSON.parse(text);
    return typeof value === "object" && value !== null ? value : null;
  } catch {
    return null;
  }
}

/**
 * A choice on a screen (a tab, a section filter) that survives leaving the screen and coming back to it. It is kept
 * for this browser tab and for this page, so the same tab of another page, or of another record, is not touched.
 *
 * The first render always uses `initial`, so the page the server sent and the one the browser draws first are the
 * same; the remembered value is applied right after. `allowed`, when given, ignores a remembered value that is no
 * longer one of the choices.
 */
export function useRememberedState<T extends string>(
  name: string,
  initial: T,
  allowed?: readonly T[],
): [T, (value: T) => void] {
  const [value, setValue] = useState<T>(initial);

  useEffect(() => {
    const saved = read(name);
    if (saved === null) return;
    if (allowed && !allowed.includes(saved as T)) return;
    // A stored value is a string the screen itself wrote; `allowed` guards the choices that can change over time.
    setValue(saved as T);
    // `allowed` is a constant list of choices; listing it would re-read the storage on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name]);

  const remember = useCallback(
    (next: T): void => {
      setValue(next);
      write(name, next);
    },
    [name],
  );

  return [value, remember];
}
