"use client";

import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import { getSessionAvailability, type BusyMember, type SessionAvailabilityResponse } from "@pte/api-client";
import { apiClient } from "@/lib/apiClient";
import { SESSION_AVAILABILITY_QUERY_KEY } from "../constants";
import { busyById, toInstant } from "../utils/busyMembers";
import { useSession } from "./index";

export interface SessionAvailabilityInput {
  /** The window as the form holds it (local date-time) or as the API returns it (ISO); empty while unset. */
  opensAt: string;
  closesAt: string;
  excludeSessionPublicId?: string;
  enabled?: boolean;
}

/** Who another exam already takes during the window; nothing is asked until the window is valid. */
export function useSessionAvailability({
  opensAt,
  closesAt,
  excludeSessionPublicId,
  enabled = true,
}: SessionAvailabilityInput): UseQueryResult<SessionAvailabilityResponse> {
  const from = toInstant(opensAt);
  const to = toInstant(closesAt);
  const valid = from !== null && to !== null && from < to;
  return useQuery({
    queryKey: [...SESSION_AVAILABILITY_QUERY_KEY, from, to, excludeSessionPublicId ?? null],
    queryFn: () =>
      getSessionAvailability(apiClient, {
        opensAt: from ?? "",
        closesAt: to ?? "",
        excludeSessionPublicId,
      }),
    enabled: enabled && valid,
  });
}

export interface ExamBusyMembers {
  busyStudents: ReadonlyMap<string, BusyMember>;
  busyProctors: ReadonlyMap<string, BusyMember>;
}

/** Who another exam takes during an existing exam's own window; the exam itself never counts as a clash. */
export function useExamBusyMembers(sessionPublicId: string, enabled: boolean): ExamBusyMembers {
  const { data: session } = useSession(sessionPublicId);
  const { data } = useSessionAvailability({
    opensAt: session?.opensAt ?? "",
    closesAt: session?.closesAt ?? "",
    excludeSessionPublicId: sessionPublicId,
    enabled,
  });
  return { busyStudents: busyById(data?.students), busyProctors: busyById(data?.proctors) };
}
