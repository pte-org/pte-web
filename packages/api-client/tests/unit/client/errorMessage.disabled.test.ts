import { afterEach, describe, expect, it } from "vitest";
import { ApiError } from "../../../src/client/apiError";
import {
  USER_FACING_ERROR_MESSAGES,
  getUserFacingApiErrorMessage,
  setUserMessageLanguage,
} from "../../../src/client/errorMessage";
import { USER_FACING_ERROR_MESSAGES_VI } from "../../../src/client/userMessagesVi";

const unavailable = (code: string | undefined, userMessage?: string): ApiError =>
  new ApiError("server", 503, code ?? "", undefined, { code, userMessage });

describe("a feature switched off is not reported as an outage", () => {
  afterEach(() => setUserMessageLanguage("en"));

  it("shows the app's own wording for a known code sent with a 503", () => {
    const error = unavailable("AI_GENERATION_DISABLED", "AI question generation is temporarily disabled.");

    expect(getUserFacingApiErrorMessage(error)).toBe(USER_FACING_ERROR_MESSAGES.AI_GENERATION_DISABLED);
    setUserMessageLanguage("vi");
    expect(getUserFacingApiErrorMessage(error)).toBe(USER_FACING_ERROR_MESSAGES_VI.AI_GENERATION_DISABLED);
  });

  it("keeps the generic server message for a 5xx without a code the app knows, never the server's text", () => {
    const generic = getUserFacingApiErrorMessage(unavailable(undefined));

    expect(getUserFacingApiErrorMessage(unavailable("SOMETHING_UNKNOWN", "stack trace text"))).toBe(generic);
    expect(generic).not.toContain("stack trace text");
  });
});
