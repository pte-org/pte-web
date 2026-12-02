import type { ApiClient } from "../../client/client";
import type { LocationOption } from "../../types/location";

export const VIETNAM_LOCATION_ENDPOINTS = {
  provinces: "/api/v1/locations/vietnam/provinces",
  wards: (provinceCode: string) =>
    `/api/v1/locations/vietnam/provinces/${encodeURIComponent(provinceCode)}/wards`,
  /** Same catalog without signing in, for the public organization application form. */
  publicProvinces: "/api/v1/public/locations/vietnam/provinces",
  publicWards: (provinceCode: string) =>
    `/api/v1/public/locations/vietnam/provinces/${encodeURIComponent(provinceCode)}/wards`,
} as const;

export function listVietnamProvinces(client: ApiClient): Promise<LocationOption[]> {
  return client.request<LocationOption[]>(VIETNAM_LOCATION_ENDPOINTS.provinces);
}

export function listVietnamWards(
  client: ApiClient,
  provinceCode: string,
): Promise<LocationOption[]> {
  return client.request<LocationOption[]>(VIETNAM_LOCATION_ENDPOINTS.wards(provinceCode));
}

export function listPublicVietnamProvinces(client: ApiClient): Promise<LocationOption[]> {
  return client.request<LocationOption[]>(VIETNAM_LOCATION_ENDPOINTS.publicProvinces);
}

export function listPublicVietnamWards(
  client: ApiClient,
  provinceCode: string,
): Promise<LocationOption[]> {
  return client.request<LocationOption[]>(VIETNAM_LOCATION_ENDPOINTS.publicWards(provinceCode));
}
