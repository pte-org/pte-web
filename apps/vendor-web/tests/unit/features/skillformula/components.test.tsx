import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { DndContext } from "@dnd-kit/core";
import type { SkillFormulaVersionResponse } from "@pte/api-client";
import { SKILL_FORMULA_VI as M } from "../../../../features/skillformula/messages/vi";
import { formulaActions } from "../../../../features/skillformula/permissions";
import { formulaVersion, number, operator } from "./fixtures";

const hoisted = vi.hoisted(() => ({
  roles: [] as string[],
  versions: [] as SkillFormulaVersionResponse[],
  one: undefined as SkillFormulaVersionResponse | undefined,
}));
const idle = { mutate: () => undefined, reset: () => undefined, isPending: false, error: null };

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: () => undefined }), usePathname: () => "/admin/scoring-rubric" }));
vi.mock("@/features/auth/api", () => ({ useCurrentUser: () => ({ data: { publicId: "me", roles: hoisted.roles }, isLoading: false }) }));
vi.mock("../../../../features/skillformula/api", () => ({
  useSkillFormulaVersions: () => ({ data: hoisted.versions, isLoading: false, isError: false }),
  useSkillFormulaVersion: () => ({ data: hoisted.one, isLoading: false, isError: false }),
  useFormulaPreview: () => ({ data: undefined, isFetching: true, isPlaceholderData: false, isError: false }),
  useCreateSkillFormula: () => idle,
  useUpdateSkillFormula: () => idle,
  useSkillFormulaStatus: () => idle,
  useDiscardSkillFormula: () => idle,
}));

import { toEditorBlocks } from "../../../../features/formulaBuilder/blockTree";
import { BlockRow, CanvasContext } from "../../../../features/formulaBuilder/components/_BlockRow";
import type { FormulaDraft } from "../../../../features/formulaBuilder/hooks/useFormulaDraft";
import { formulaErrorCodes, FormulaIssues } from "../../../../features/formulaBuilder/components/_FormulaIssues";
import { skillFormulaKit } from "../../../../features/skillformula/kit";
import type { FormulaCheck } from "../../../../features/skillformula/hooks/useFormulaCheck";
import { CriteriaTabs } from "../../../../features/skillformula/components/CriteriaTabs";
import { SkillFormulaEditor } from "../../../../features/skillformula/components/SkillFormulaEditor";
import { SkillFormulaEditView } from "../../../../features/skillformula/components/SkillFormulaEditView";
import { SkillFormulaListView } from "../../../../features/skillformula/components/SkillFormulaListView";
import { SkillFormulaView } from "../../../../features/skillformula/components/SkillFormulaView";
import { FormulaInfoList } from "../../../../features/skillformula/components/_FormulaInfoButton";

const render = (node: React.ReactElement): string => renderToStaticMarkup(<LocaleProvider>{node}</LocaleProvider>);

beforeEach(() => {
  hoisted.roles = ["PLATFORM_ADMIN"];
  hoisted.versions = [formulaVersion(1, "ACTIVE"), formulaVersion(2, "DRAFT")];
  hoisted.one = formulaVersion(2, "DRAFT");
});

describe("scoring criteria tabs", () => {
  it("has the two tabs without counts and starts on the item criteria", () => {
    const html = render(<CriteriaTabs itemCriteria={<p>items-screen</p>} skillScale={<p>skill-screen</p>} />);

    expect(html).toContain(M.tabItems);
    expect(html).toContain(M.tabSkill);
    expect(html).toContain("items-screen");
    expect(html).not.toContain("skill-screen");
    expect(html).not.toContain("rounded-full bg-[var(--surface-subtle)] px-1.5");
  });
});

describe("skill formula list", () => {
  it("shows each version with its formula, scale and rounding", () => {
    const html = render(<SkillFormulaListView />);

    for (const text of [M.columnFormula, M.columnScale, M.statusACTIVE, M.statusDRAFT, M.roundingHALF_UP, "10 – 90",
      "10 + 80 × (Σ(w × avg ÷ 100) ÷ Σ(w))", M.create]) {
      expect(html).toContain(text);
    }
  });

  it("puts the name first, before the version and status", () => {
    const html = render(<SkillFormulaListView />);

    expect(html).toContain("Scale 2");
    // The status filter sits in the toolbar, so the column order is read from the table head alone.
    const head = html.slice(html.indexOf("<thead"), html.indexOf("</thead>"));
    const columns = [M.name, M.columnVersion, M.columnStatus].map((column) => head.indexOf(column));
    expect(columns[0]).toBeGreaterThan(-1);
    expect(columns).toEqual([...columns].sort((left, right) => left - right));
    expect(html).toContain('href="/admin/scoring-rubric/skill-formula/new"');
  });

  it("is read only for a user who may not write", () => {
    hoisted.roles = ["EXAMINER"];

    expect(render(<SkillFormulaListView />)).not.toContain(M.create);
  });
});

describe("skill formula pages", () => {
  it("draws the builder with its palette, formula and fraction for a draft", () => {
    const html = render(<SkillFormulaEditView id="id-2" />);

    for (const text of [M.paletteTitle, M.canvasTitle, M.previewTitle, M.save, M.submit, M.rounding, M.scale]) {
      expect(html).toContain(text);
    }
    expect(html).toContain("data-formula-fraction");
    expect(html).toContain(M.blockSum);
    // Nothing is said about Overall on this page, and there is no try-it-out box.
    expect(html).not.toContain("Overall");
  });

  it("opens a new formula empty, with nothing to save or submit yet", () => {
    const html = render(<SkillFormulaEditor />);

    for (const text of [M.create, M.name, M.paletteTitle, M.save, M.submit]) expect(html).toContain(text);
    expect(html).toContain('maxLength="150"');
    expect(html).toContain('<output id="skill-scale"');
    expect(html).toContain('value=""');
    expect(html).not.toContain(M.statusDRAFT);
    expect(html).not.toContain(M.moreActions);
    // Nothing can be drawn yet, so there is no preview section at all.
    expect(html).not.toContain(M.previewTitle);
    expect(html).not.toContain(M.previewIncomplete);
  });

  it("shows the read-only page for a version that can no longer change", () => {
    hoisted.one = formulaVersion(1, "ACTIVE");

    const html = render(<SkillFormulaEditView id="id-1" />);

    expect(html).not.toContain(M.paletteTitle);
    expect(html).toContain(M.statusACTIVE);
    // The header carries the name and the version, so the card does not repeat the name.
    expect(html).toContain(">Scale 1</h1>");
    expect(html).toContain(">v1<");
    expect(html).not.toContain(`>${M.name}<`);
  });

  it("offers activation and rejection of a pending version to a decider", () => {
    hoisted.one = formulaVersion(2, "PENDING");

    const html = render(<SkillFormulaView id="id-2" />);

    expect(html).toContain(M.activate);
    expect(html).toContain(M.reject);
    expect(html).toContain(M.pendingNote);
  });

  it("does not offer a manager their own version to activate", () => {
    hoisted.roles = ["ACADEMIC_MANAGER"];
    hoisted.one = formulaVersion(2, "PENDING", { authorUserPublicId: "me" });

    const html = render(<SkillFormulaView id="id-2" />);

    expect(html).not.toContain(`>${M.activate}<`);
    expect(html).toContain(M.reject);
  });
});

describe("formula version information", () => {
  const approved = formulaVersion(1, "ACTIVE", {
    authorName: "An Author", approverName: "An Approver", updatedByName: "An Editor",
    submittedAt: "2026-12-13T02:00:00Z", activatedAt: "2026-12-13T02:12:00Z",
  });

  it("stays behind the (i) button of the card until it is pressed", () => {
    hoisted.one = approved;

    const html = render(<SkillFormulaView id="id-1" />);

    expect(html).toContain(`aria-label="${M.versionInfo}"`);
    expect(html).toContain('aria-expanded="false"');
    for (const text of [M.author, M.approver, "An Author", "An Approver"]) expect(html).not.toContain(text);
  });

  it("lists who wrote and approved the version and when", () => {
    const html = render(<FormulaInfoList version={approved} />);

    for (const text of [M.author, "An Author", M.approver, "An Approver", M.submittedAt, M.activatedAt]) {
      expect(html).toContain(text);
    }
    expect(html).not.toContain("An Editor");
    expect(html).not.toContain(M.retiredAt);
  });

  it("leaves out what a draft does not have yet", () => {
    const html = render(<FormulaInfoList version={formulaVersion(2, "DRAFT", { authorName: "An Author" })} />);

    expect(html).toContain("An Author");
    for (const text of [M.approver, M.submittedAt, M.activatedAt]) expect(html).not.toContain(text);
  });
});

describe("formula canvas", () => {
  const blocks = toEditorBlocks([number("10"), operator("+"), number("80")]);
  const canvas = (selected: FormulaDraft["selected"]): string => {
    const draft = { blocks, selected, cursor: { containerId: null, index: 0 } } as unknown as FormulaDraft;
    return render(
      <DndContext id="test">
        <CanvasContext.Provider value={{ draft, invalid: new Set(), kit: skillFormulaKit(M) }}>
          <BlockRow blocks={blocks} containerId={null} depth={0} />
        </CanvasContext.Provider>
      </DndContext>,
    );
  };

  it("offers to remove the selected block only", () => {
    expect(canvas(null)).not.toContain(`aria-label="${M.remove}"`);
    expect(canvas(blocks[2]!).split(`aria-label="${M.remove}"`)).toHaveLength(2);
  });
});

describe("formula issues", () => {
  const rejected: FormulaCheck = {
    checking: false,
    failed: false,
    invalid: new Set(),
    result: { valid: false, errors: [{ blockPath: "", code: "FORMULA_EMPTY" }], expression: null, scaleMin: null, scaleMax: null },
  };

  it("are reported once the canvas holds something, not on an untouched one", () => {
    expect(render(<FormulaIssues kit={skillFormulaKit(M)} check={rejected} refusal={null} empty={false} />)).toContain(M.FORMULA_EMPTY);
    expect(render(<FormulaIssues kit={skillFormulaKit(M)} check={rejected} refusal={null} empty />)).not.toContain(M.FORMULA_EMPTY);
    expect(render(<FormulaIssues kit={skillFormulaKit(M)} check={rejected} refusal="FORMULA_NESTED_SUM" empty />)).toContain(M.FORMULA_NESTED_SUM);
  });

  it("turns the canvas red for a wrong formula, not for a preview that could not be fetched", () => {
    expect(formulaErrorCodes({ check: rejected, refusal: null, empty: false })).toEqual(["FORMULA_EMPTY"]);
    const unreachable: FormulaCheck = { ...rejected, result: undefined, failed: true };
    expect(formulaErrorCodes({ check: unreachable, refusal: null, empty: false })).toEqual([]);
    expect(render(<FormulaIssues kit={skillFormulaKit(M)} check={unreachable} refusal={null} empty={false} />)).toContain(M.previewFailed);
  });

  it("starts a new formula with what to do instead of an error", () => {
    expect(render(<SkillFormulaEditor />)).toContain(M.canvasEmpty);
  });
});

describe("formula actions", () => {
  it("follow the server's rules", () => {
    expect(formulaActions("DRAFT", ["ACADEMIC_STAFF"], true)).toMatchObject({ edit: true, submit: true, discard: true, activate: false });
    expect(formulaActions("REJECTED", ["ACADEMIC_STAFF"], true)).toMatchObject({ edit: true, discard: false });
    expect(formulaActions("PENDING", ["ACADEMIC_STAFF"], false)).toMatchObject({ activate: false, reject: false });
    expect(formulaActions("PENDING", ["PLATFORM_ADMIN"], true)).toMatchObject({ activate: true, reject: true });
    expect(formulaActions("ACTIVE", ["PLATFORM_ADMIN"], false)).toMatchObject({ edit: false, activate: false, discard: false });
  });
});
