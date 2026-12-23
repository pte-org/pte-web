import { decodeAccessTokenClaims } from "@pte/api-client";
import type { PteSession } from "./sessionStorage";

type SessionLifecycleListener = () => void;

let generation = 0;
/**
 * The actor of the stored session; `undefined` until it is first read. A page opened on a stored session starts
 * from it, so the first token refresh after a reload is not taken for a switch of actor (which drops every
 * in-flight request and clears the query cache).
 */
let identity: string | null | undefined;
const listeners = new Set<SessionLifecycleListener>();

function sessionIdentity(session: PteSession): string | null {
  const claims = decodeAccessTokenClaims(session.accessToken);
  if (!claims) return null;
  return `${claims.sub}|${claims.tenantId ?? ""}|${[...claims.roles].sort().join(",")}`;
}

function notify(): void {
  for (const listener of listeners) listener();
}

/** Takes the session found in storage as the current actor, once: a later read never moves the generation. */
export function noteSessionFound(session: PteSession | null): void {
  if (identity !== undefined) return;
  identity = session ? sessionIdentity(session) : null;
}

/** Advances only when the protected actor/tenant changes, not on token refresh. */
export function noteSessionSaved(session: PteSession): void {
  const nextIdentity = sessionIdentity(session);
  if (nextIdentity === identity) return;
  identity = nextIdentity;
  generation += 1;
  notify();
}

export function noteSessionCleared(): void {
  if (identity === null || identity === undefined) {
    generation += 1;
    notify();
    return;
  }
  identity = null;
  generation += 1;
  notify();
}

export function getSessionGeneration(): number {
  return generation;
}

export function subscribeSessionLifecycle(listener: SessionLifecycleListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
