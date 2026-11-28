import { DEFAULT_PAGE_SIZE, type ApiClient, type PagedResult } from "../../client/client";
import type { CreateOrderRequest, OrderResponse, OrderStatus } from "../../types/billing";

export const ORDER_ENDPOINTS = {
  orders: "/api/v1/orders",
  order: (publicId: string) => `/api/v1/orders/${publicId}`,
  orderStatus: (publicId: string) => `/api/v1/orders/${publicId}/status`,
} as const;

export interface OrderListFilters {
  status?: OrderStatus;
  createdFrom?: string;
  createdTo?: string;
}

export function getOrder(client: ApiClient, publicId: string): Promise<OrderResponse> {
  return client.request<OrderResponse>(ORDER_ENDPOINTS.order(publicId));
}

export function listOrders(
  client: ApiClient,
  page = 0,
  size = DEFAULT_PAGE_SIZE,
  search?: string,
  filters: OrderListFilters = {},
): Promise<PagedResult<OrderResponse>> {
  const params = new URLSearchParams({ page: String(page), size: String(size) });
  const normalizedSearch = search?.trim();
  if (normalizedSearch) params.set("search", normalizedSearch);
  if (filters.status) params.set("status", filters.status);
  if (filters.createdFrom) params.set("createdFrom", filters.createdFrom);
  if (filters.createdTo) params.set("createdTo", filters.createdTo);
  return client.request<PagedResult<OrderResponse>>(
    `${ORDER_ENDPOINTS.orders}?${params.toString()}`,
  );
}

export function createOrder(
  client: ApiClient,
  payload: CreateOrderRequest,
): Promise<OrderResponse> {
  return client.request(ORDER_ENDPOINTS.orders, { method: "POST", body: payload });
}

export interface CancelOrderRequest {
  action: "CANCEL";
}

export function cancelOrder(
  client: ApiClient,
  publicId: string,
): Promise<OrderResponse> {
  return client.request<OrderResponse>(ORDER_ENDPOINTS.orderStatus(publicId), {
    method: "PATCH",
    body: { action: "CANCEL" },
  });
}
