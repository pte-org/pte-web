import { afterEach, describe, expect, it, vi } from "vitest";
import type { ApiClient } from "../../../src/client/client";
import { uploadStudentPhoto } from "../../../src/requests/media";
import { removeStudentPhoto, setStudentPhoto } from "../../../src/requests/user";

function fakeClient(): ApiClient & { request: ReturnType<typeof vi.fn> } {
  return {
    request: vi.fn(),
    upload: vi.fn(),
    uploadDownload: vi.fn(),
    download: vi.fn(),
  } as unknown as ApiClient & { request: ReturnType<typeof vi.fn> };
}

const SIGNED = {
  mediaPublicId: "media-1",
  uploadUrl: "https://api.cloudinary.test/image/upload",
  apiKey: "key",
  timestamp: "123",
  signature: "sig",
  folder: "student-photos",
  resourceType: "image",
  expiresInSeconds: 600,
  allowedFormats: "jpg,png",
};

describe("student photo requests", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("binds and removes a photo on the student's photo endpoint", async () => {
    const client = fakeClient();
    client.request.mockResolvedValue({});

    await setStudentPhoto(client, "student-1", "media-1");
    await removeStudentPhoto(client, "student-1");

    expect(client.request).toHaveBeenNthCalledWith(1, "/api/v1/users/student-1/photo", {
      method: "PUT",
      body: { mediaPublicId: "media-1" },
    });
    expect(client.request).toHaveBeenNthCalledWith(2, "/api/v1/users/student-1/photo", {
      method: "DELETE",
    });
  });

  it("uploads to Cloudinary with the signed allowed_formats, then confirms and returns the media id", async () => {
    const client = fakeClient();
    client.request.mockResolvedValueOnce(SIGNED).mockResolvedValueOnce(undefined);
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        public_id: "student-photos/media-1",
        asset_id: "asset-1",
        secure_url: "https://cdn/x.jpg",
        resource_type: "image",
        format: "jpg",
        bytes: 1000,
        version: 7,
        signature: "resp-sig",
      }),
    });
    vi.stubGlobal("fetch", fetchMock);
    const file = new File(["x"], "me.jpg", { type: "image/jpeg" });

    const mediaId = await uploadStudentPhoto(client, file);

    expect(mediaId).toBe("media-1");
    expect(client.request).toHaveBeenNthCalledWith(1, "/api/v1/objects", {
      method: "POST",
      body: { contentType: "image/jpeg", assetKind: "STUDENT_PHOTO", sizeBytes: 1 },
    });
    const sent = fetchMock.mock.calls[0][1].body as FormData;
    expect(sent.get("allowed_formats")).toBe("jpg,png");
    expect(sent.get("public_id")).toBe("media-1");
    expect(sent.get("folder")).toBe("student-photos");
    expect(client.request).toHaveBeenNthCalledWith(
      2,
      "/api/v1/objects/media-1/complete",
      expect.objectContaining({ method: "POST" }),
    );
  });

  it("does not confirm anything when Cloudinary rejects the upload", async () => {
    const client = fakeClient();
    client.request.mockResolvedValueOnce(SIGNED);
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ ok: false }));

    await expect(
      uploadStudentPhoto(client, new File(["x"], "me.png", { type: "image/png" })),
    ).rejects.toThrow();
    expect(client.request).toHaveBeenCalledTimes(1);
  });
});
