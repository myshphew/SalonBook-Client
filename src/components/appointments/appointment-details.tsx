import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import { serviceNameOf, type Appointment } from "@/lib/appointments";
import { formatDate, formatDuration, formatMoment, formatPrice } from "@/lib/format";

/** Everything about one appointment. The admin also sees who asked for it. */
export function AppointmentDetails({
  appointment,
  onClose,
  showCustomer = false,
}: {
  appointment: Appointment | undefined;
  onClose: () => void;
  showCustomer?: boolean;
}) {
  return (
    <Dialog
      open={Boolean(appointment)}
      onClose={onClose}
      title={appointment ? serviceNameOf(appointment) : ""}
      wide
      actions={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {appointment && <Details appointment={appointment} showCustomer={showCustomer} />}
    </Dialog>
  );
}

function Details({ appointment, showCustomer }: { appointment: Appointment; showCustomer: boolean }) {
  const { service, customer } = appointment;
  return (
    <dl className="grid divide-y divide-line border-y border-line">
      {showCustomer && (
        <Row label="Customer">
          {customer ? (
            <>
              <span className="block font-medium wrap-anywhere">{customer.name}</span>
              <span className="block wrap-anywhere">{customer.email}</span>
              <span className="block text-plum-grey">{customer.phone || "No phone number"}</span>
            </>
          ) : (
            "Deleted account"
          )}
        </Row>
      )}
      <Row label="Date">{formatDate(appointment.appointmentDate)}</Row>
      <Row label="Time">{appointment.timeSlot}</Row>
      {service && <Row label="Category">{service.category}</Row>}
      {service && <Row label="Estimated duration">{formatDuration(service.duration)}</Row>}
      <Row label="Price">{formatPrice(appointment.servicePrice)}</Row>
      <Row label="Appointment">
        <StatusBadge status={appointment.status} />
      </Row>
      <Row label="Payment">
        <StatusBadge status={appointment.paymentStatus} />
        {appointment.paidAt && <span className="ml-3">{formatMoment(appointment.paidAt)}</span>}
      </Row>
      <Row label="Requested">{formatMoment(appointment.createdAt)}</Row>
      <Row label="Message">
        {appointment.message ? (
          <span className="wrap-anywhere whitespace-pre-line">{appointment.message}</span>
        ) : (
          <span className="text-plum-grey">No message</span>
        )}
      </Row>
    </dl>
  );
}

export function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-x-6 py-3 sm:grid-cols-[10rem_1fr]">
      <dt className="text-sm/6.5 text-plum-grey">{label}</dt>
      <dd className="tabular-nums">{children}</dd>
    </div>
  );
}
