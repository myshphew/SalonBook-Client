import { queryOptions } from "@tanstack/react-query";
import { api } from "./api";
import type { Appointment } from "./appointments";

export type AppointmentTotals = {
  total: number;
  pending: number;
  confirmed: number;
  cancelled: number;
};

// These keys start with "appointments", so every change to one refreshes the totals too.
const fresh = { staleTime: 0 };

export const customerStatsQuery = queryOptions({
  queryKey: ["appointments", "stats", "customer"],
  queryFn: ({ signal }) =>
    api<{ appointments: AppointmentTotals; next: Appointment | null }>("/stats/customer", { signal }),
  ...fresh,
});

export const adminStatsQuery = queryOptions({
  queryKey: ["appointments", "stats", "admin"],
  queryFn: ({ signal }) =>
    api<{
      customers: number;
      activeServices: number;
      appointments: AppointmentTotals;
      payments: number;
      newest: Appointment[];
    }>("/stats/admin", { signal }),
  ...fresh,
});
