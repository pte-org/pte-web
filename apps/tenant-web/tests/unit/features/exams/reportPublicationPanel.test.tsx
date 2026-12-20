import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { ReportPublicationPanel } from "../../../../features/exams/components/ReportPublicationPanel";

const mocks = vi.hoisted(() => ({ state: vi.fn() }));

vi.mock("@pte/ui", () => ({
  Alert: ({ children }: { children: string }) => <p role="alert">{children}</p>,
  Button: ({ children, disabled }: { children: string; disabled?: boolean }) => (
    <button disabled={disabled}>{children}</button>
  ),
  ConfirmDialog: () => null,
  useLocale: () => ({ locale: "en", t: (_key: string, fallback: string) => fallback }),
  useToast: () => ({ showToast: vi.fn() }),
}));
vi.mock("../../../../features/exams/api", () => ({
  usePublishSessionReports: () => ({ isPending: false }),
  useReportPublicationSummary: () => ({ data: undefined, isLoading: false, error: null }),
}));
vi.mock("../../../../features/exams/hooks/useReportPublicationState", () => ({
  useReportPublicationState: mocks.state,
}));

const render = (canPublish: boolean | undefined, isFetching = false): string => {
  mocks.state.mockReturnValue({
    closed: true,
    publicationLocked: false,
    preflight: {
      data: canPublish === undefined ? undefined : { canPublish, readyAttemptCount: 0, submittedAttemptCount: 1 },
      isFetching,
      error: null,
    },
  });
  return renderToStaticMarkup(<ReportPublicationPanel sessionPublicId="session-1" sessionStatus="CLOSED" />);
};

describe("report publication button", () => {
  it("is locked while the readiness check says the reports cannot be published", () => {
    const html = render(false);

    expect(html).toContain('<button disabled="">Approve and publish</button>');
    expect(html).toContain("Cannot publish yet");
  });

  it("can be pressed once the reports are ready", () => {
    expect(render(true)).toContain("<button>Approve and publish</button>");
  });

  it("can be pressed before the first readiness check answers", () => {
    expect(render(undefined)).toContain("<button>Approve and publish</button>");
  });
});
