import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";
import { ApiError } from "@pte/api-client";
import { LocaleProvider } from "@pte/ui";

const hoisted = vi.hoisted(() => ({ openBatch: null as { publicId: string } | null }));
vi.mock("@/lib/apiClient", () => ({ apiClient: {} }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock("../../../../features/questiongeneration/api", () => ({
  useOpenGenerationBatch: () => ({ data: hoisted.openBatch }),
}));

import { GenerationDialogNotices } from "../../../../features/questiongeneration/components/_GenerationDialogNotices";
import { GenerationMatrix } from "../../../../features/questiongeneration/components/_GenerationMatrix";
import { GenerationMatrixToolbar } from "../../../../features/questiongeneration/components/_GenerationMatrixToolbar";
import { GenerationMixSlot } from "../../../../features/questiongeneration/components/_GenerationMixNote";
import { GenerationSidebar } from "../../../../features/questiongeneration/components/_GenerationSidebar";
import type { GenerationSelectionState } from "../../../../features/questiongeneration/hooks/useGenerationSelection";
import { generationNoticeFor } from "../../../../features/questiongeneration/hooks/useGenerationSubmit";
import { dialogMessages as en } from "../../../../features/questiongeneration/messages/dialog.en";
import { newRow } from "../../../../features/questiongeneration/utils/generationSelection";

const render = (ui: ReactElement): string =>
  renderToStaticMarkup(<LocaleProvider>{ui}</LocaleProvider>);

const state = (rows: GenerationSelectionState["selection"]["rows"]): GenerationSelectionState => ({
  selection: { pool: "PRACTICE", defaultCefr: "B2", sharedTopicText: "", rows },
  multiplier: 1,
  overCap: null,
  filledSelection: null,
  setMultiplier: vi.fn(),
  setShared: vi.fn(),
  canUndo: false,
  update: vi.fn(),
  setCell: vi.fn(),
  fillEach: vi.fn(),
  preset: vi.fn(),
  singleLevel: vi.fn(),
  restore: vi.fn(),
  removeRow: vi.fn(),
  clear: vi.fn(),
  undo: vi.fn(),
});

describe("generation popup parts", () => {
  it("shows the pre-filled editor task type in its CEFR cell and row total", () => {
    const taskTypes = [
      {
        taskType: "WRITE_ESSAY",
        section: "WRITING",
        needsAudio: false,
        needsImage: false,
        estimatedSecondsPerItem: 60,
      },
      {
        taskType: "READ_ALOUD",
        section: "SPEAKING",
        needsAudio: true,
        needsImage: false,
        estimatedSecondsPerItem: 60,
      },
    ];
    const html = render(
      <GenerationMatrix
        taskTypes={taskTypes}
        state={state([newRow("WRITE_ESSAY", "WRITING", "B2", 3)])}
        messages={en}
        pictureEnabled
      />,
    );
    expect(html).toContain(en.skillWRITING);
    expect(html).toContain(en.skillSPEAKING);
    expect(html).toMatch(/value="3"/);
  });

  it("keeps the picture kind of a Describe Image row out of the grid and badges what the row sets apart", () => {
    const taskTypes = [
      {
        taskType: "DESCRIBE_IMAGE",
        section: "SPEAKING",
        needsAudio: false,
        needsImage: true,
        estimatedSecondsPerItem: 60,
      },
    ];
    const plain = [newRow("DESCRIBE_IMAGE", "SPEAKING", "B1", 2)];
    const custom = [{ ...plain[0], imageKind: "CHART" as const, topicText: "Sport" }];
    const renderRows = (rows: typeof plain): string =>
      render(<GenerationMatrix taskTypes={taskTypes} state={state(rows)} messages={en} pictureEnabled />);

    const closed = renderRows(plain);
    expect(closed).not.toContain(en.imageKindLabel);
    expect(closed).not.toContain(en.rowOwnTopics);

    const badged = renderRows(custom);
    expect(badged).toContain(en.imageKindCHART);
    expect(badged).toContain(en.rowOwnTopics);
  });

  it("hides what is left today when the quota is unlimited", () => {
    const quota = {
      usedToday: 70,
      dailyLimit: 0,
      remaining: null,
      unlimited: true,
      scope: null,
      maxItemsPerBatch: 500,
    };
    const html = render(
      <GenerationSidebar
        state={state([newRow("READ_ALOUD", "SPEAKING", "B2", 30)])}
        total={30}
        etaSeconds={1800}
        quota={quota}
        presets={[]}
        mix={null}
        shares={[]}
        cap={500}
        messages={en}
      />,
    );
    expect(html).not.toContain(en.summaryRemaining);
    expect(html).toContain("30");
  });

  it("shows what is left and which limit binds when a limit applies", () => {
    const quota = {
      usedToday: 5,
      dailyLimit: 100,
      remaining: 3,
      unlimited: false,
      scope: "GLOBAL" as const,
      maxItemsPerBatch: 50,
    };
    const html = render(
      <GenerationSidebar
        state={state([])}
        total={0}
        etaSeconds={0}
        quota={quota}
        presets={[]}
        mix={null}
        shares={[]}
        cap={50}
        messages={en}
      />,
    );
    expect(html).toContain(en.summaryRemaining);
    expect(html).toContain(en.summaryScopeGLOBAL);
  });

  it("names the template whose CEFR mix spread the questions, with the way back to one level", () => {
    const spread = state([newRow("READ_ALOUD", "SPEAKING", "B2", 4)]);
    const html = render(
      <GenerationMixSlot
        state={{ ...spread, selection: { ...spread.selection, spreadByMix: true } }}
        mix={{ templateName: "PTE 22 task type", templateVersion: 5, targets: [] }}
        shares={[
          { level: "B1", percent: 50 },
          { level: "C1", percent: 50 },
        ]}
        messages={en}
      />,
    );
    expect(html).toContain("PTE 22 task type v5: B1 50% · C1 50%");
    expect(html).toContain(en.mixSingleLevel);
  });

  it("hides the preset buttons when the server has none (e.g. refused with 403)", () => {
    const html = render(
      <GenerationMatrixToolbar
        taskTypes={[]}
        presets={[]}
        shares={[]}
        supported={new Set()}
        cap={500}
        last={null}
        state={state([])}
        messages={en}
      />,
    );
    expect(html).not.toContain(en.presetFull);
    expect(html).toContain(en.matrixUndo);
  });

  it("explains a refused 'N per type' with its own numbers, not the preset wording", () => {
    const refused = { ...state([]), overCap: { total: 2178, fillEach: { perType: 99, typeCount: 22 } } };
    const html = render(
      <GenerationMatrixToolbar
        taskTypes={[]}
        presets={[]}
        shares={[]}
        supported={new Set()}
        cap={500}
        last={null}
        state={refused}
        messages={en}
      />,
    );
    expect(html).toContain("99 questions × 22 task types = 2178 questions");
    expect(html).toContain("at most 22 per type");
    expect(html).not.toContain("Choose fewer exams");
  });

  it("links the running batch when the server says one already runs", () => {
    hoisted.openBatch = { publicId: "b-9" };
    const html = render(
      <GenerationDialogNotices
        notice="alreadyRunning"
        messages={en}
      />,
    );
    expect(html).toContain("/admin/questions/ai-batches/b-9");
    expect(html).toContain(en.openRunningBatch);
  });

  it("falls back to the question bank when no running batch can be named", () => {
    hoisted.openBatch = null;
    const html = render(
      <GenerationDialogNotices
        notice="alreadyRunning"
        messages={en}
      />,
    );
    expect(html).toContain('href="/admin/questions"');
  });

  it("maps the batch refusals to in-popup notices and leaves others to a toast", () => {
    const refusal = (code: string): ApiError =>
      new ApiError("conflict", 409, code, undefined, { code });
    expect(generationNoticeFor(refusal("GENERATION_BATCH_DISABLED"))).toBe("batchDisabled");
    expect(generationNoticeFor(refusal("GENERATION_JOB_ALREADY_RUNNING"))).toBe("alreadyRunning");
    expect(generationNoticeFor(refusal("GENERATION_DAILY_LIMIT_REACHED"))).toBeNull();
  });
});
