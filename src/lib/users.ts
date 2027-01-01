import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api } from "./api";
import { toQuery } from "./services";
import type { AppointmentTotals } from "./stats";

export type Customer = {
  _id: string;
  name: string;
  email: string;
  image?: string;
  phone?: string;
  isBlocked: boolean;
  createdAt?: string;
};

export type CustomerStatus = "active" | "blocked";

export const customerStatusLabels: Record<CustomerStatus, string> = {
  active: "Active",
  blocked: "Blocked",
};

type CustomerFilters = { search?: string; status?: CustomerStatus; page?: number };
type CustomerList = { users: Customer[]; total: number; page: number; pages: number };

export const customersQuery = (filters: CustomerFilters) =>
  queryOptions({
    queryKey: ["users", "list", filters],
    queryFn: ({ signal }) => api<CustomerList>(`/admin/users${toQuery(filters)}`, { signal }),
    placeholderData: keepPreviousData,
  });

export const customerQuery = (id: string) =>
  queryOptions({
    queryKey: ["users", "one", id],
    queryFn: ({ signal }) =>
      api<Customer & { appointments: AppointmentTotals }>(`/admin/users/${id}`, { signal }),
    staleTime: 0,
  });

export const setBlocked = (id: string, isBlocked: boolean) =>
  api<Customer>(`/admin/users/${id}/block`, { method: "PATCH", body: { isBlocked } });
