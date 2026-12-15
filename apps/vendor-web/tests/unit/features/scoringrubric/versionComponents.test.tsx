import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { ActivationAcknowledgement } from "../../../../features/scoringrubric/components/_ActivationAcknowledgement";
import { TraitEditor } from "../../../../features/scoringrubric/components/_TraitEditor";
import { LevelTextEditor } from "../../../../features/scoringrubric/components/_LevelTextEditor";
import { VersionDiffPanel } from "../../../../features/scoringrubric/components/_VersionDiffPanel";
import { RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";
import { rubric, trait } from "./fixtures";

const hoisted = vi.hoisted(() => ({ samples: [] as { before: number | null; after: number | null; failed: boolean; pending: boolean }[] }));
vi.mock("../../../../features/scoringrubric/versionApi", () => ({ useImpactSamples: () => hoisted.samples }));

const diff = { expectedActiveVersionPublicId: "active", diffDigest: "digest", changes: [
  { path: "taskTypes.DESCRIBE_IMAGE.traitScales.CONTENT", beforeValue: "6", afterValue: "4" },
] };
const image = rubric("DESCRIBE_IMAGE", ["SPEAKING"], { traits: [trait("CONTENT", 6, false, { displayNameVi: "Nội dung", displayNameEn: "Content" })] });
const names = new Map([["DESCRIBE_IMAGE.CONTENT", "Nội dung"]]);
const acknowledgement = (): string => renderToStaticMarkup(<LocaleProvider><ActivationAcknowledgement versionId="draft" diff={diff}
  activeRubrics={[image]} pending={false} text={RUBRIC_EDIT_TEXT.vi} onConfirm={() => undefined} /></LocaleProvider>);

it("requires acknowledgement before enabling activation and says who the version applies to", () => {
  hoisted.samples = [{ before: 60, after: 62, failed: false, pending: false }, { before: 40, after: 41, failed: false, pending: false }];
  const html = acknowledgement();
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.confirm);
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.scopeWarning);
  expect(html).toMatch(/<button[^>]*disabled=""/);
  expect(html).not.toContain(RUBRIC_EDIT_TEXT.vi.reasonLabel);
});
it("shows the change in words, not as a parameter path", () => {
  hoisted.samples = [];
  const html = acknowledgement();
  expect(html).toContain("Nội dung · thang điểm");
  expect(html).not.toContain(diff.changes[0].path);
});
it("asks for a reason when a sample score moves by ten points or more", () => {
  hoisted.samples = [{ before: 50, after: 64, failed: false, pending: false }];
  const html = acknowledgement();
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.reasonLabel);
  expect(html).toContain("14 điểm");
});
it("asks for a reason too when the sample scores could not be calculated", () => {
  hoisted.samples = [{ before: null, after: null, failed: true, pending: false }];
  const html = acknowledgement();
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.reasonLabel);
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.impactError);
});
it("shows server diff values", () => {
  const html = renderToStaticMarkup(<VersionDiffPanel diff={diff} traitNames={names} text={RUBRIC_EDIT_TEXT.vi} />);
  expect(html).toContain(">6<"); expect(html).toContain(">4<");
});
it("edits no weight and explains the RA dynamic scale", () => {
  const ra = rubric("READ_ALOUD", ["SPEAKING"], { traits: [trait("CONTENT", null, true)] });
  const html = renderToStaticMarkup(<LocaleProvider><TraitEditor rubric={ra} value={{ traitScales: { CONTENT: "PER_WORD" },
    formBands: null, gateEnabled: {} }} disabled text={RUBRIC_EDIT_TEXT.vi} selectedKey={undefined} onSelect={() => undefined} onChange={() => undefined} /></LocaleProvider>);
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.perWord);
  // Only the Score Guide's own figures are shown: no share of the total is worked out.
  expect(html).not.toContain("%");
  expect(html).not.toContain("Trọng số");
  // A per-word maximum is not a number to type, and there is no other number on the card.
  expect(html).not.toContain('type="number"');
});

it("shows every level description of the picked trait in the level editor", () => {
  const levels = [{ level: 0, text: "No words correct." }, { level: 1, text: "Some words correct." }];
  const content = trait("CONTENT", 1, false, { levels, pearsonLevels: levels });
  const html = renderToStaticMarkup(<LocaleProvider><LevelTextEditor trait={content} traitName="Content" value={{ traitScales: { CONTENT: 1 }, formBands: null, gateEnabled: {} }} disabled={false} text={RUBRIC_EDIT_TEXT.vi} onChange={() => undefined} /></LocaleProvider>);
  expect(html).toContain("Mô tả mức của Content");
  expect(html).toContain("No words correct.");
  expect(html).toContain("Some words correct.");
});
