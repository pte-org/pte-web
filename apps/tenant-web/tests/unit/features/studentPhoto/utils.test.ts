import { describe, expect, it, vi } from "vitest";
import { STUDENT_PHOTO_MAX_BYTES, STUDENT_PHOTO_TEXT } from "@/features/studentPhoto/constants";
import { createThenAttachPhoto, photoFileError } from "@/features/studentPhoto/utils";

const fileOf = (type: string, size: number): File =>
  ({ type, size }) as File;

describe("photoFileError", () => {
  it("accepts JPG and PNG up to the limit and explains what is wrong otherwise", () => {
    expect(photoFileError(fileOf("image/jpeg", 10), STUDENT_PHOTO_TEXT)).toBeNull();
    expect(photoFileError(fileOf("image/png", STUDENT_PHOTO_MAX_BYTES), STUDENT_PHOTO_TEXT)).toBeNull();
    expect(photoFileError(fileOf("image/gif", 10), STUDENT_PHOTO_TEXT)).toBe(STUDENT_PHOTO_TEXT.invalidType);
    expect(photoFileError(fileOf("image/png", STUDENT_PHOTO_MAX_BYTES + 1), STUDENT_PHOTO_TEXT))
      .toBe(STUDENT_PHOTO_TEXT.tooLarge);
  });
});

describe("createThenAttachPhoto", () => {
  const created = { created: [{ publicId: "s1" }] };

  it("attaches the photo to the account it just created", async () => {
    const onCreated = vi.fn();
    const attach = vi.fn().mockResolvedValue(undefined);

    await createThenAttachPhoto(async () => created, onCreated, attach);

    expect(onCreated).toHaveBeenCalledWith(created);
    expect(attach).toHaveBeenCalledWith("s1");
  });

  it("attaches nothing when the creation fails or the row is skipped", async () => {
    const onCreated = vi.fn();
    const attach = vi.fn();

    await createThenAttachPhoto(async () => Promise.reject(new Error("422")), onCreated, attach);
    expect(onCreated).not.toHaveBeenCalled();

    await createThenAttachPhoto(async () => ({ created: [] }), onCreated, attach);
    expect(onCreated).toHaveBeenCalledOnce();
    expect(attach).not.toHaveBeenCalled();
  });

  it("keeps the account when the photo fails", async () => {
    const onCreated = vi.fn();

    await expect(
      createThenAttachPhoto(async () => created, onCreated, () => Promise.reject(new Error("cloudinary"))),
    ).resolves.toBeUndefined();
    expect(onCreated).toHaveBeenCalledWith(created);
  });
});
