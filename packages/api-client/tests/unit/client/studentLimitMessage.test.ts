import { afterEach, describe, expect, it } from "vitest";
import { ApiError } from "../../../src/client/apiError";
import { getUserFacingApiErrorMessage, setUserMessageLanguage } from "../../../src/client/errorMessage";

const CODE = "STUDENT_LIMIT_EXCEEDED: current=0, limit=50, adding=60";
const limitError = (): ApiError => new ApiError("conflict", 409, CODE, null, { code: CODE });

describe("student limit error message", () => {
  afterEach(() => setUserMessageLanguage("en"));

  it("says how many students were added and how many still fit, in English", () => {
    const message = getUserFacingApiErrorMessage(limitError());

    expect(message).toContain("60 students");
    expect(message).toContain("50 more");
    expect(message).not.toMatch(/STUDENT_LIMIT_EXCEEDED|conflicts with the current data/);
  });

  it("says the same in Vietnamese", () => {
    setUserMessageLanguage("vi");
    const message = getUserFacingApiErrorMessage(limitError());

    expect(message).toContain("60 học viên");
    expect(message).toContain("50");
    expect(message).not.toMatch(/STUDENT_LIMIT_EXCEEDED/);
  });

  it("subtracts students already added from what still fits", () => {
    const code = "STUDENT_LIMIT_EXCEEDED: current=45, limit=50, adding=10";
    const message = getUserFacingApiErrorMessage(new ApiError("conflict", 409, code, null, { code }));

    expect(message).toContain("only add 5 more");
  });
});
