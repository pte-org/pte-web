import type { ApiClient } from "../../client/client";
import type { QuestionPool } from "../../types/question";

export interface CloudinaryUploadRequest {
  contentType: string;
  assetKind: "AUDIO_PROMPT" | "IMAGE_PROMPT" | "STUDENT_PHOTO";
  sizeBytes: number;
  /** Pool of the question the file is for; the server files it under that pool's folder. */
  pool?: QuestionPool;
}

export interface CloudinaryUploadResponse {
  mediaPublicId: string;
  uploadUrl: string;
  apiKey: string;
  timestamp: string;
  signature: string;
  folder: string;
  resourceType: string;
  expiresInSeconds: number;
  /** Formats the signature allows; must be sent back unchanged as `allowed_formats`. Absent when unrestricted. */
  allowedFormats?: string | null;
}

export interface CloudinaryCompleteRequest {
  publicId: string;
  assetId: string;
  secureUrl: string;
  resourceType: string;
  format?: string;
  bytes?: number;
  durationSeconds?: number;
  version?: number;
  signature?: string;
}

export interface MediaPreviewResponse {
  url: string;
  expiresInSeconds: number;
  durationSeconds: number | null;
}

export const MEDIA_ENDPOINTS = {
  objects: "/api/v1/objects",
  complete: (id: string) => `/api/v1/objects/${id}/complete`,
  preview: (id: string) => `/api/v1/objects/${id}/preview-url`,
} as const;

export function requestCloudinaryUpload(
  client: ApiClient,
  payload: CloudinaryUploadRequest,
): Promise<CloudinaryUploadResponse> {
  return client.request<CloudinaryUploadResponse>(MEDIA_ENDPOINTS.objects, {
    method: "POST",
    body: payload,
  });
}

export function completeCloudinaryUpload(
  client: ApiClient,
  id: string,
  payload: CloudinaryCompleteRequest,
): Promise<void> {
  return client.request<void>(MEDIA_ENDPOINTS.complete(id), { method: "POST", body: payload });
}

export function getMediaPreview(client: ApiClient, id: string): Promise<MediaPreviewResponse> {
  return client.request<MediaPreviewResponse>(MEDIA_ENDPOINTS.preview(id));
}

/** Cloudinary's reply to a direct upload; only the fields the server's `complete` step needs. */
interface CloudinaryUploadResult {
  public_id: string;
  asset_id: string;
  secure_url: string;
  resource_type: string;
  format?: string;
  bytes?: number;
  version?: number;
  signature?: string;
}

/**
 * Uploads one student photo straight to Cloudinary with the server-signed request and confirms it with the
 * server. Returns the media id to bind to the student with `setStudentPhoto`.
 *
 * The signature covers `allowed_formats`, so it is sent back exactly as the server returned it; without it
 * Cloudinary rejects the upload as an invalid signature.
 */
export async function uploadStudentPhoto(client: ApiClient, file: File): Promise<string> {
  const signed = await requestCloudinaryUpload(client, {
    contentType: file.type,
    assetKind: "STUDENT_PHOTO",
    sizeBytes: file.size,
  });
  const body = new FormData();
  body.append("file", file);
  body.append("api_key", signed.apiKey);
  body.append("timestamp", signed.timestamp);
  body.append("signature", signed.signature);
  body.append("folder", signed.folder);
  body.append("public_id", signed.mediaPublicId);
  if (signed.allowedFormats) body.append("allowed_formats", signed.allowedFormats);
  const response = await fetch(signed.uploadUrl, { method: "POST", body });
  if (!response.ok) throw new Error("Photo upload failed");
  const uploaded = (await response.json()) as CloudinaryUploadResult;
  await completeCloudinaryUpload(client, signed.mediaPublicId, {
    publicId: uploaded.public_id,
    assetId: uploaded.asset_id,
    secureUrl: uploaded.secure_url,
    resourceType: uploaded.resource_type,
    format: uploaded.format,
    bytes: uploaded.bytes,
    version: uploaded.version,
    signature: uploaded.signature,
  });
  return signed.mediaPublicId;
}
