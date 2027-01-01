import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api } from "./api";

/** The same list as on the server. */
export const categories = [
  "Haircut & Styling",
  "Hair Coloring",
  "Hair Treatment",
  "Facial & Skincare",
  "Makeup",
  "Manicure & Pedicure",
  "Spa & Massage",
] as const;
export type Category = (typeof categories)[number];

export type Service = {
  _id: string;
  serviceName: string;
  category: Category;
  description: string;
  price: number;
  duration: number;
  image: string;
  status: "active" | "inactive";
  createdAt: string;
};

export type ServiceList = { services: Service[]; total: number; page: number; pages: number };

export type ServiceSort = "newest" | "price-asc" | "price-desc";
export type DurationGroup = "short" | "medium" | "long";

export type ServiceFilters = {
  search?: string;
  category?: Category;
  sort?: ServiceSort;
  duration?: DurationGroup;
  page?: number;
  limit?: number;
};

export function toQuery(filters: Record<string, string | number | undefined>) {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(filters)) {
    if (value !== undefined && value !== "") query.set(name, String(value));
  }
  const text = query.toString();
  return text && `?${text}`;
}

export function servicesPath(filters: { category?: Category }) {
  return `/services${toQuery(filters)}`;
}

/** Active services. Nobody has to sign in for these. */
export const servicesQuery = (filters: ServiceFilters) =>
  queryOptions({
    queryKey: ["services", "list", filters],
    queryFn: ({ signal }) =>
      api<ServiceList>(`/services${toQuery(filters)}`, { auth: false, signal }),
    // Keeps the last results on screen while the next ones load.
    placeholderData: keepPreviousData,
  });

export const categoriesQuery = queryOptions({
  queryKey: ["services", "categories"],
  queryFn: ({ signal }) =>
    api<{ name: Category; count: number }[]>("/services/categories", { auth: false, signal }),
});

export const serviceQuery = (id: string) =>
  queryOptions({
    queryKey: ["services", "one", id],
    queryFn: ({ signal }) => api<Service>(`/services/${encodeURIComponent(id)}`, { signal }),
  });

/** Includes inactive services. Admins only. */
export const adminServicesQuery = (filters: ServiceFilters) =>
  queryOptions({
    queryKey: ["services", "admin", filters],
    queryFn: ({ signal }) => api<ServiceList>(`/admin/services${toQuery(filters)}`, { signal }),
    placeholderData: keepPreviousData,
  });

export type ServiceValues = Omit<Service, "_id" | "createdAt">;

export const createService = (values: ServiceValues) =>
  api<Service>("/services", { method: "POST", body: values });

export const updateService = (id: string, changes: Partial<ServiceValues>) =>
  api<Service>(`/services/${encodeURIComponent(id)}`, { method: "PATCH", body: changes });

export const deleteService = (id: string) =>
  api<void>(`/services/${encodeURIComponent(id)}`, { method: "DELETE" });
