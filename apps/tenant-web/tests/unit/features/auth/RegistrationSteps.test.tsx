import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { RegistrationSteps, stepProgressText } from "@/features/auth/components/_RegistrationSteps";
import { REGISTRATION_TEXT_VI } from "@/features/auth/registrationVietnamese";
import type { RegistrationStep } from "@/features/auth/registrationForm";

const render = (current: RegistrationStep): string =>
  renderToStaticMarkup(<RegistrationSteps text={REGISTRATION_TEXT_VI} current={current} />);

describe("RegistrationSteps", () => {
  it("names both steps and says which one this is", () => {
    const html = render(1);

    expect(html).toContain(REGISTRATION_TEXT_VI.stepOrganization);
    expect(html).toContain(REGISTRATION_TEXT_VI.stepVerification);
  });

  it("words the progress for the heading row", () => {
    expect(stepProgressText(REGISTRATION_TEXT_VI, 1)).toBe("Bước 1/2");
    expect(stepProgressText(REGISTRATION_TEXT_VI, 2)).toBe("Bước 2/2");
  });

  it("marks only the current step for assistive technology", () => {
    expect(render(1).match(/aria-current="step"/g)).toHaveLength(1);
    expect(render(2).match(/aria-current="step"/g)).toHaveLength(1);
  });

  it("shows the first step as done once the second is reached", () => {
    expect(render(1)).not.toContain("✓");
    expect(render(2)).toContain("✓");
  });

  it("is a labelled navigation landmark", () => {
    expect(render(1)).toContain(`aria-label="${REGISTRATION_TEXT_VI.stepsLabel}"`);
  });
});
