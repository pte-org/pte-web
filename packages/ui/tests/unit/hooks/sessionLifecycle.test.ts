import { beforeEach, describe, expect, it, vi } from "vitest";

const SESSION_KEY = "pte.session";

const token = (sub: string, nonce: string): string => {
  const payload = Buffer.from(JSON.stringify({ sub, roles: ["PLATFORM_ADMIN"], nonce })).toString("base64url");
  return `header.${payload}.signature`;
};

const session = (sub: string, nonce: string) => ({
  accessToken: token(sub, nonce),
  refreshToken: `refresh-${nonce}`,
  roles: ["PLATFORM_ADMIN" as const],
});

/** A fresh page: the modules start over while the browser storage keeps what the last page stored. */
async function openPage(stored: ReturnType<typeof session> | null) {
  vi.resetModules();
  const store = new Map<string, string>();
  if (stored) store.set(SESSION_KEY, JSON.stringify(stored));
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => void store.set(key, value),
      removeItem: (key: string) => void store.delete(key),
    },
  });
  const lifecycle = await import("../../../src/hooks/sessionLifecycle");
  const { sessionStorage } = await import("../../../src/hooks/sessionStorage");
  return { ...lifecycle, sessionStorage };
}

describe("the session generation", () => {
  beforeEach(() => vi.unstubAllGlobals());

  it("stays the same when the first token refresh after a reload keeps the actor", async () => {
    const page = await openPage(session("admin", "old"));
    const before = page.getSessionGeneration();

    page.sessionStorage.save(session("admin", "refreshed"));

    expect(page.getSessionGeneration()).toBe(before);
  });

  it("also when the refresh is the first thing that touches the stored session", async () => {
    const page = await openPage(session("admin", "old"));
    const before = page.getSessionGeneration();
    const listener = vi.fn();
    page.subscribeSessionLifecycle(listener);

    page.sessionStorage.save(session("admin", "refreshed"));

    expect(page.getSessionGeneration()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
  });

  it("advances when another actor signs in", async () => {
    const page = await openPage(session("admin", "old"));
    page.sessionStorage.retrieve();
    const before = page.getSessionGeneration();

    page.sessionStorage.save(session("someone-else", "new"));

    expect(page.getSessionGeneration()).toBe(before + 1);
  });

  it("advances on the first sign-in of a page opened signed out, and on sign-out", async () => {
    const page = await openPage(null);
    page.sessionStorage.retrieve();
    const before = page.getSessionGeneration();

    page.sessionStorage.save(session("admin", "first"));
    expect(page.getSessionGeneration()).toBe(before + 1);

    page.sessionStorage.clear();
    expect(page.getSessionGeneration()).toBe(before + 2);
  });
});
