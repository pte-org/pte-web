import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@pte/ui", () => ({
  useLocale: () => ({ locale: "en", t: (_key: string, fallback?: string) => fallback ?? _key }),
  PencilIcon: () => <svg data-icon="pencil" />,
  XIcon: () => <svg />,
}));

import { StudentPhotoThumb } from "@/features/studentPhoto/components/StudentPhotoThumb";

describe("StudentPhotoThumb", () => {
  it("shows a clickable face crop when the student has a photo", () => {
    const html = renderToStaticMarkup(
      <StudentPhotoThumb name="Alice" thumbnailUrl="https://cdn.test/t.jpg" photoUrl="https://cdn.test/l.jpg" />,
    );
    expect(html).toContain("<button");
    expect(html).toContain('src="https://cdn.test/t.jpg"');
    expect(html).toContain('aria-label="View photo of Alice"');
    // The large photo is only mounted once the avatar is clicked, and a viewer has no edit hint.
    expect(html).not.toContain("https://cdn.test/l.jpg");
    expect(html).not.toContain('data-icon="pencil"');
  });

  it("shows a static placeholder when there is no photo and nothing to edit", () => {
    const html = renderToStaticMarkup(<StudentPhotoThumb name="Bob" thumbnailUrl={null} />);
    expect(html).not.toContain("<button");
    expect(html).not.toContain("<img");
    expect(html).toContain('aria-label="No photo for Bob"');
    expect(html).toContain(">B<");
  });

  it("stays clickable without a photo when the host can upload one", () => {
    const html = renderToStaticMarkup(
      <StudentPhotoThumb name="Bob" thumbnailUrl={null} actions={<span>upload</span>} />,
    );
    expect(html).toContain("<button");
    expect(html).toContain('data-icon="pencil"');
  });
});
