import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import { LocaleProvider } from "@pte/ui";
import { ResponseRenderer } from "../../../../features/examiner/components/ResponseRenderer";
import { EXAMINER_WORK_TEXT_VI } from "../../../../features/examiner/messages/workVi";

it("says a skipped question has no answer instead of showing an empty value", () => {
  const html = renderToStaticMarkup(<LocaleProvider><ResponseRenderer
    response={{ kind: "EMPTY", text: null, mediaUrl: null, options: [], gapValues: null, wordIndices: null }} /></LocaleProvider>);
  expect(html).toContain(EXAMINER_WORK_TEXT_VI.NO_ANSWER);
  expect(html).not.toContain("<audio");
});
