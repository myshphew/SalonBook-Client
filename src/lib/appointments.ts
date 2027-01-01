import { keepPreviousData, queryOptions } from "@tanstack/react-query";
import { api } from "./api";
import { toQuery, type Service } from "./services";

export const appointmentStatuses = ["pending", "confirmed", "cancelled"] as const;
export type AppointmentStatus = (typeof appointmentStatuses)[number];

export type Appointment = {
  _id: string;
  /** Null when the salon has deleted the service since. */
  service: Pick<Service, "_id" | "serviceName" | "category" | "image" | "duration"> | null;
  customer: { _id: string; name: string; email: string; image?: string; phone?: string } | null;
  /** The date at the salon, such as "2027-01-14". */
  appointmentDate: string;
  timeSlot: string;
  message: string;
  servicePrice: number;
  status: AppointmentStatus;
  paymentStatus: "unpaid" | "paid";
  /** When Stripe confirmed the payment. */
  paidAt?: string;
  createdAt: string;
};

export type AppointmentList = {
  appointments: Appointment[];
  total: number;
  page: number;
  pages: number;
};

export type AppointmentFilters = { status?: AppointmentStatus; page?: number; limit?: number };

export type Slots = {
  date: string;
  /** Today at the salon, which can differ from today where the customer is. */
  today: string;
  lastDate: string;
  slots: { time: string; status: "free" | "booked" | "past" }[];
};

/** Leave the date out to ask about today. */
export const slotsQuery = (date?: string) =>
  queryOptions({
    queryKey: ["appointments", "slots", date ?? "today"],
    queryFn: ({ signal }) => api<Slots>(`/appointments/slots${toQuery({ date })}`, { signal }),
    // Other people book too, so ask again each time the form opens.
    staleTime: 0,
  });

const listQuery = (path: string, key: string) => (filters: AppointmentFilters) =>
  queryOptions({
    queryKey: ["appointments", key, filters],
    queryFn: ({ signal }) => api<AppointmentList>(`${path}${toQuery(filters)}`, { signal }),
    placeholderData: keepPreviousData,
  });

export const ownAppointmentsQuery = listQuery("/appointments", "own");
export const allAppointmentsQuery = listQuery("/admin/appointments", "all");

export const ownAppointmentQuery = (id: string) =>
  queryOptions({
    queryKey: ["appointments", "one", id],
    queryFn: ({ signal }) => api<Appointment>(`/appointments/${encodeURIComponent(id)}`, { signal }),
  });

/** The appointment that belongs to a Stripe Checkout page. */
export const checkoutQuery = (sessionId: string) =>
  queryOptions({
    queryKey: ["appointments", "checkout", sessionId],
    queryFn: ({ signal }) =>
      api<Appointment>(`/appointments/checkout/${encodeURIComponent(sessionId)}`, { signal }),
  });

export type AppointmentRequest = {
  serviceId: string;
  appointmentDate: string;
  timeSlot: string;
  message: string;
};

export const requestAppointment = (values: AppointmentRequest) =>
  api<Appointment>("/appointments", { method: "POST", body: values });

/** Returns the address of Stripe's payment page. */
export const startCheckout = (id: string) =>
  api<{ url: string }>(`/appointments/${id}/checkout`, { method: "POST" });

const change = (path: string, action: string) => (appointment: Appointment) =>
  api<Appointment>(`${path}/${appointment._id}/${action}`, { method: "PATCH" });

export const cancelOwnAppointment = change("/appointments", "cancel");
export const confirmAppointment = change("/admin/appointments", "confirm");
export const cancelAppointment = change("/admin/appointments", "cancel");

export const canPay = ({ status, paymentStatus }: Appointment) =>
  status === "confirmed" && paymentStatus === "unpaid";

export const serviceNameOf = ({ service }: Pick<Appointment, "service">) =>
  service?.serviceName ?? "Deleted service";

export const statusLabels: Record<AppointmentStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  cancelled: "Cancelled",
};

/** Reads ?status= from the address, and ignores anything that isn't a status. */
export const readStatus = (params: URLSearchParams) =>
  appointmentStatuses.find((status) => status === params.get("status"));
