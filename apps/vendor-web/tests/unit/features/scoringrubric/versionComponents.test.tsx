import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { ActivationAcknowledgement } from "../../../../features/scoringrubric/components/_ActivationAcknowledgement";
import { TraitWeightEditor } from "../../../../features/scoringrubric/components/_TraitWeightEditor";
import { LevelTextEditor } from "../../../../features/scoringrubric/components/_LevelTextEditor";
import { VersionDiffPanel } from "../../../../features/scoringrubric/components/_VersionDiffPanel";
import { RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";
import { rubric, trait } from "./fixtures";


const diff = { expectedActiveVersionPublicId: "active", diffDigest: "digest", changes: [
  { path: "taskTypes.DESCRIBE_IMAGE.traitWeights.CONTENT", beforeValue: "6", afterValue: "4" },
] };
const image = rubric("DESCRIBE_IMAGE", ["SPEAKING"], { traits: [trait("CONTENT", 6, false, { displayNameVi: "Nội dung", displayNameEn: "Content" })] });
const names = new Map([["DESCRIBE_IMAGE.CONTENT", "Nội dung"]]);
const acknowledgement = (): string => renderToStaticMarkup(<LocaleProvider><ActivationAcknowledgement diff={diff}
  activeRubrics={[image]} pending={false} text={RUBRIC_EDIT_TEXT.vi} onConfirm={() => undefined} /></LocaleProvider>);

it("requires acknowledgement before enabling activation and says who the version applies to", () => {
  const html = acknowledgement();
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.confirm);
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.scopeWarning);
  expect(html).toMatch(/<button[^>]*disabled=""/);
  // Activation asks for no reason: the confirmed diff is the record of the change.
  expect(html).not.toContain("<textarea");
});
it("shows the change in words, not as a parameter path", () => {
  const html = acknowledgement();
  expect(html).toContain(">Nội dung<"); expect(html).toContain(">trọng số<");
  expect(html).not.toContain(diff.changes[0].path);
});
it("shows server diff values", () => {
  const html = renderToStaticMarkup(<VersionDiffPanel diff={diff} traitNames={names} activeLevels={new Map()} text={RUBRIC_EDIT_TEXT.vi} />);
  expect(html).toContain("6 → 4");
});
it("shows the API default weight and the RA dynamic-scale notice", () => {
  const ra = rubric("READ_ALOUD", ["SPEAKING"], { traits: [trait("CONTENT", null, true, { defaultWeight: 1, weight: 2 })] });
  const html = renderToStaticMarkup(<LocaleProvider><TraitWeightEditor rubric={ra} value={{ traitWeights: { CONTENT: 2 },
    traitScales: { CONTENT: "PER_WORD" }, formBands: null, gateEnabled: {} }} disabled text={RUBRIC_EDIT_TEXT.vi} selectedKey={undefined} onSelect={() => undefined} onChange={() => undefined} /></LocaleProvider>);
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.perWord);
  expect(html).toContain(`${RUBRIC_EDIT_TEXT.vi.pearsonShort}: 1`);
  // Only the Score Guide's own figures are shown: no share of the total is worked out.
  expect(html).not.toContain("%");
  expect(html).toContain('type="number"');
  expect(html).toContain(RUBRIC_EDIT_TEXT.vi.resetPearson);
  expect(html).toMatch(/disabled=""/);
});

it("shows every level description of the picked trait in the level editor", () => {
  const levels = [{ level: 0, text: "No words correct." }, { level: 1, text: "Some words correct." }];
  const content = trait("CONTENT", 1, false, { defaultWeight: 1, levels, pearsonLevels: levels });
  const html = renderToStaticMarkup(<LocaleProvider><LevelTextEditor trait={content} traitName="Content" value={{ traitWeights: { CONTENT: 1 },
    traitScales: { CONTENT: 1 }, formBands: null, gateEnabled: {} }} disabled={false} text={RUBRIC_EDIT_TEXT.vi} onChange={() => undefined} /></LocaleProvider>);
  expect(html).toContain("Mô tả mức của Content");
  expect(html).toContain("No words correct.");
  expect(html).toContain("Some words correct.");
});
