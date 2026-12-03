"use client";

import {
  listPublicApplicationQuestions,
  listPublicVietnamProvinces,
  listPublicVietnamWards,
  type LocationOption,
  type PublicApplicationQuestion,
} from "@pte/api-client";
import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";

const REGISTRATION_QUESTIONS_QUERY_KEY = ["registration", "questions"] as const;
const REGISTRATION_LOCATIONS_QUERY_KEY = ["registration", "locations"] as const;
/** Provinces and wards change rarely; an hour avoids refetching while someone fills in the form. */
const LOCATION_STALE_TIME_MS = 60 * 60 * 1000;

export function usePublicApplicationQuestions(): UseQueryResult<PublicApplicationQuestion[]> {
  return useQuery({
    queryKey: REGISTRATION_QUESTIONS_QUERY_KEY,
    queryFn: () => listPublicApplicationQuestions(apiClient),
  });
}

export function usePublicProvinces(): UseQueryResult<LocationOption[]> {
  return useQuery({
    queryKey: [...REGISTRATION_LOCATIONS_QUERY_KEY, "provinces"],
    queryFn: () => listPublicVietnamProvinces(apiClient),
    staleTime: LOCATION_STALE_TIME_MS,
  });
}

export function usePublicWards(provinceCode: string | null): UseQueryResult<LocationOption[]> {
  return useQuery({
    queryKey: [...REGISTRATION_LOCATIONS_QUERY_KEY, "wards", provinceCode],
    queryFn: () => listPublicVietnamWards(apiClient, provinceCode ?? ""),
    enabled: Boolean(provinceCode),
    staleTime: LOCATION_STALE_TIME_MS,
  });
}
