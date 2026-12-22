import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { ActivationAcknowledgement, ActivationConfirmBar } from "../../../../features/scoringrubric/components/_ActivationAcknowledgement";
import { TraitEditor } from "../../../../features/scoringrubric/components/_TraitEditor";
import { LevelTextEditor } from "../../../../features/scoringrubric/components/_LevelTextEditor";
import { VersionDiffPanel } from "../../../../features/scoringrubric/components/_VersionDiffPanel";
import { RUBRIC_EDIT_TEXT } from "../../../../features/scoringrubric/versionConstants";
import { rubric, trait } from "./fixtures";


const diff = { expectedActiveVersionPublicId: "active", diffDigest: "digest", changes: [
  { path: "taskTypes.DESCRIBE_IMAGE.traitScales.CONTENT", beforeValue: "6", afterValue: "4" },
] };
const image = rubric("DESCRIBE_IMAGE", ["SPEAKING"], { traits: [trait("CONTENT", 6, false, { displayNameVi: "Nội dung", displayNameEn: "Content" })] });
const names = new Map([["DESCRIBE_IMAGE.CONTENT", "Nội dung"]]);
const acknowledgement = (): string => renderToStaticMarkup(<LocaleProvider><ActivationAcknowledgement diff={diff}
  activeRubrics={[image]} text={RUBRIC_EDIT_TEXT.vi} />
  <ActivationConfirmBar diff={diff} pending={false} text={RUBRIC_EDIT_TEXT.vi} onConfirm={() => undefined} /></LocaleProvider>);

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
  expect(html).toContain(">Nội dung<"); expect(html).toContain(">thang điểm<");
  expect(html).not.toContain(diff.changes[0].path);
});
it("gives each group a chevron to fold it, and strikes through only the text of a removed level", () => {
  const removed = { ...diff, changes: [{ path: "taskTypes.WRITE_ESSAY.levelTexts.CONTENT[2]", beforeValue: "\"gone\"", afterValue: null }] };
  const html = renderToStaticMarkup(<VersionDiffPanel diff={removed} traitNames={names} activeLevels={new Map()} text={RUBRIC_EDIT_TEXT.vi} />);
  expect(html).toMatch(/<summary[^>]*>[\s\S]*<svg[^>]*>[\s\S]*<\/summary>/);
  expect(html).toMatch(/<p class="mb-1 text-xs font-semibold uppercase">[^<]*<\/p><p class="whitespace-pre-wrap line-through">gone<\/p>/);
});
it("shows server diff values in a box toned by the kind of change, the old value struck through", () => {
  const html = renderToStaticMarkup(<VersionDiffPanel diff={diff} traitNames={names} activeLevels={new Map()} text={RUBRIC_EDIT_TEXT.vi} />);
  expect(html).toMatch(/<li class="[^"]*bg-amber-50[^"]*">.*<span class="[^"]*line-through[^"]*">6<\/span> → <span class="[^"]*font-semibold[^"]*">4<\/span>/);
  const added = { ...diff, changes: [{ path: "taskTypes.WRITE_ESSAY.formBands[2].minWords", beforeValue: null, afterValue: "300" }] };
  expect(renderToStaticMarkup(<VersionDiffPanel diff={added} traitNames={names} activeLevels={new Map()} text={RUBRIC_EDIT_TEXT.vi} />))
    .toMatch(/<li class="[^"]*bg-emerald-50/);
  const removed = { ...diff, changes: [{ path: "taskTypes.WRITE_ESSAY.formBands[2].minWords", beforeValue: "300", afterValue: null }] };
  expect(renderToStaticMarkup(<VersionDiffPanel diff={removed} traitNames={names} activeLevels={new Map()} text={RUBRIC_EDIT_TEXT.vi} />))
    .toMatch(/<li class="[^"]*bg-rose-50/);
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
