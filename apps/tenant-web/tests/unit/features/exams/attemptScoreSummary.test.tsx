import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { AttemptScoreSummary } from "../../../../features/exams/components/AttemptScoreSummary";

const mocks = vi.hoisted(() => ({ report: vi.fn() }));

vi.mock("@pte/ui", () => ({
  Alert: () => null,
  AllSectionsIcon: () => <i data-icon="all" />,
  BookOpenIcon: () => <i data-icon="reading" />,
  HeadphoneIcon: () => <i data-icon="listening" />,
  MicIcon: () => <i data-icon="speaking" />,
  PencilIcon: () => <i data-icon="writing" />,
  LoadingState: () => null,
  useLocale: () => ({ t: (_key: string, fallback: string) => fallback }),
}));
vi.mock("../../../../features/exams/api/attemptReport", () => ({ useAttemptReport: mocks.report }));

const skill = (name: string, score: number | null, scaleMin: number | null, scaleMax: number | null) => ({
  skill: name,
  score,
  sufficientData: score !== null,
  appliedWeight: null,
  scaleMin,
  scaleMax,
});

const render = (communicativeSkills: ReturnType<typeof skill>[]): string => {
  mocks.report.mockReturnValue({
    data: { published: true, overall: null, communicativeSkills, includesUnselectedAiScores: false },
    isLoading: false,
    isError: false,
  });
  return renderToStaticMarkup(<AttemptScoreSummary attemptPublicId="attempt-1" />);
};

describe("score summary of one attempt", () => {
  it("marks each card with the icon of its skill", () => {
    const html = render([skill("SPEAKING", 30, 0, 50), skill("LISTENING", 40, 0, 50)]);

    expect(html).toContain('data-icon="speaking"');
    expect(html).toContain('data-icon="listening"');
  });

  it("shows the shared scale once under the cards", () => {
    const html = render([skill("SPEAKING", 30, 0, 50), skill("WRITING", null, 0, 50)]);

    expect(html.split("0 – 50")).toHaveLength(2);
    expect(html).toContain("Score scale");
  });

  it("shows no scale when the scores are on different ones", () => {
    expect(render([skill("SPEAKING", 30, 0, 50), skill("WRITING", 40, 0, 80)])).not.toContain("Score scale");
  });

  it("shows no scale when the report has none", () => {
    expect(render([skill("SPEAKING", null, null, null)])).not.toContain("Score scale");
  });
});
