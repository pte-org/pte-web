import { beforeEach, describe, expect, it, vi } from "vitest";

// Node environment without a DOM: effects run at once and one ref lives across a test's "renders".
const hoisted = vi.hoisted(() => ({
  showToast: vi.fn(),
  ref: null as { current: unknown } | null,
}));

vi.mock("react", async (importOriginal) => ({
  ...(await importOriginal<typeof import("react")>()),
  useEffect: (effect: () => void) => effect(),
  useRef: (initial: unknown) => {
    hoisted.ref ??= { current: initial };
    return hoisted.ref;
  },
}));

vi.mock("../../../src/components/Toast", () => ({
  useToast: () => ({ showToast: hoisted.showToast }),
}));

import { useToastOnChange } from "../../../src/components/useToastOnChange";

beforeEach(() => {
  hoisted.showToast.mockClear();
  hoisted.ref = null;
});

describe("useToastOnChange", () => {
  it("does not repeat a value already present when the component mounts", () => {
    const stale = new Error("old");
    useToastOnChange(stale, "Save failed", "error");

    expect(hoisted.showToast).not.toHaveBeenCalled();
  });

  it("shows the message once when a new value appears", () => {
    const failure = new Error("boom");
    useToastOnChange(null, "Save failed", "error");
    useToastOnChange(failure, "Save failed", "error");
    useToastOnChange(failure, "Save failed", "error");

    expect(hoisted.showToast).toHaveBeenCalledTimes(1);
    expect(hoisted.showToast).toHaveBeenCalledWith("Save failed", { tone: "error", title: undefined });
  });

  it("shows again for the next failure after the value cleared", () => {
    useToastOnChange(null, "Save failed", "error");
    useToastOnChange(new Error("first"), "Save failed", "error");
    useToastOnChange(null, "Save failed", "error");
    useToastOnChange(new Error("second"), "Save failed", "error");

    expect(hoisted.showToast).toHaveBeenCalledTimes(2);
  });

  it("stays silent without a message", () => {
    useToastOnChange(null, null, "success");
    useToastOnChange(true, null, "success");

    expect(hoisted.showToast).not.toHaveBeenCalled();
  });
});
