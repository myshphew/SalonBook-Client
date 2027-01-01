"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { AppointmentDetails } from "@/components/appointments/appointment-details";
import { StatusFilter } from "@/components/appointments/status-filter";
import { useAppointmentAction } from "@/components/appointments/use-appointment-action";
import { MessagePanel, PageHeader, Panel, TableLoading } from "@/components/dashboard/dashboard-page";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  allAppointmentsQuery,
  cancelAppointment,
  confirmAppointment,
  readStatus,
  serviceNameOf,
  type Appointment,
} from "@/lib/appointments";
import { formatDate, formatMoment, formatPrice } from "@/lib/format";
import { readPage } from "@/lib/page-number";

const path = "/dashboard/admin/appointments";

export function ManageAppointments() {
  const params = useSearchParams();
  const status = readStatus(params);
  const page = readPage(params);
  const { data, error, isPending, refetch } = useQuery(allAppointmentsQuery({ status, page }));

  return (
    <>
      <PageHeader title="Manage appointments">
        Confirm a request, and the customer can pay for it. The newest requests come first.
      </PageHeader>
      <StatusFilter href={path} current={status} />
      {isPending ? (
        <TableLoading label="Loading appointments" />
      ) : error ? (
        <MessagePanel>
          <ErrorState title="The appointments didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : data.appointments.length === 0 ? (
        <MessagePanel>
          <EmptyState
            title={
              status ? `No ${status} appointments` : page > 1 ? "There's nothing on this page" : "No requests yet"
            }
            action={
              (status || page > 1) && (
                <ButtonLink href={path} variant="secondary">
                  Show all appointments
                </ButtonLink>
              )
            }
          >
            {status || page > 1
              ? "The others are in the full list."
              : "When a customer requests an appointment, it appears here."}
          </EmptyState>
        </MessagePanel>
      ) : (
        <>
          <AppointmentsTable appointments={data.appointments} />
          <Pages page={page} pages={data.pages} href={path} />
        </>
      )}
    </>
  );
}

function AppointmentsTable({ appointments }: { appointments: Appointment[] }) {
  const [viewing, setViewing] = useState<Appointment>();
  const [cancelling, setCancelling] = useState<Appointment>();
  const confirm = useAppointmentAction(confirmAppointment, "Appointment confirmed");
  const cancel = useAppointmentAction(cancelAppointment, "Appointment cancelled", () =>
    setCancelling(undefined),
  );

  const columns: Column<Appointment>[] = [
    {
      header: "Customer",
      className: "xl:w-48",
      cell: ({ customer }) =>
        customer ? (
          <>
            <span className="block font-medium wrap-anywhere">{customer.name}</span>
            <span className="block text-sm wrap-anywhere text-plum-grey">{customer.email}</span>
          </>
        ) : (
          "Deleted account"
        ),
    },
    {
      header: "Service",
      cell: (appointment) => (
        <>
          <span className="block wrap-anywhere">{serviceNameOf(appointment)}</span>
          {appointment.message && (
            <span className="line-clamp-2 text-sm wrap-anywhere text-plum-grey">
              “{appointment.message}”
            </span>
          )}
        </>
      ),
    },
    {
      header: "Date and time",
      cell: ({ appointmentDate, timeSlot }) => (
        <>
          <span className="block whitespace-nowrap tabular-nums">{formatDate(appointmentDate, "short")}</span>
          <span className="block tabular-nums">{timeSlot}</span>
        </>
      ),
    },
    { header: "Price", numeric: true, cell: ({ servicePrice }) => formatPrice(servicePrice) },
    {
      header: "Status",
      cell: ({ status, paymentStatus }) => (
        <div className="flex flex-wrap justify-end gap-2 xl:grid xl:justify-start xl:justify-items-start">
          <StatusBadge status={status} />
          <StatusBadge status={paymentStatus} />
        </div>
      ),
    },
    {
      header: "Requested",
      cell: ({ createdAt }) => (
        <span className="text-sm whitespace-nowrap tabular-nums">{formatMoment(createdAt, "short")}</span>
      ),
    },
    {
      header: "Actions",
      hideLabel: true,
      cell: (appointment) => {
        const isConfirming =
          confirm.isPending && confirm.variables._id === appointment._id;
        const forReaders = (
          <span className="sr-only">
            , {serviceNameOf(appointment)} for {appointment.customer?.name ?? "a deleted account"}
          </span>
        );
        return (
          <div className="flex flex-wrap gap-x-6 pt-2 xl:grid xl:justify-items-start xl:pt-0">
            {appointment.status === "pending" && (
              <Button
                variant="quiet"
                size="table"
                className="xl:h-8"
                busy={isConfirming}
                busyLabel="Confirming"
                onClick={() => confirm.mutate(appointment)}
              >
                <span>Confirm{forReaders}</span>
              </Button>
            )}
            {appointment.status !== "cancelled" && (
              <Button
                variant="quiet"
                size="table"
                className="xl:h-8"
                onClick={() => setCancelling(appointment)}
              >
                <span>Cancel{forReaders}</span>
              </Button>
            )}
            <Button
              variant="quiet"
              size="table"
              className="xl:h-8"
              onClick={() => setViewing(appointment)}
            >
              <span>View details{forReaders}</span>
            </Button>
          </div>
        );
      },
    },
  ];

  const isRequest = cancelling?.status === "pending";

  return (
    <>
      <Panel>
        <DataTable
          caption="Appointments"
          columns={columns}
          rows={appointments}
          rowKey={(appointment) => appointment._id}
        />
      </Panel>
      <AppointmentDetails appointment={viewing} onClose={() => setViewing(undefined)} showCustomer />
      <ConfirmDialog
        open={Boolean(cancelling)}
        onClose={() => setCancelling(undefined)}
        onConfirm={() => cancelling && cancel.mutate(cancelling)}
        title={isRequest ? "Cancel this request?" : "Cancel this appointment?"}
        confirmLabel={isRequest ? "Cancel request" : "Cancel appointment"}
        busyLabel="Cancelling"
        keepLabel={isRequest ? "Keep request" : "Keep appointment"}
        busy={cancel.isPending}
      >
        {cancelling && (
          <>
            <p>
              {serviceNameOf(cancelling)} for {cancelling.customer?.name ?? "a deleted account"} on{" "}
              {formatDate(cancelling.appointmentDate)} at {cancelling.timeSlot}. This can&apos;t be
              undone, and the time slot becomes free.
            </p>
            {cancelling.paymentStatus === "paid" && (
              <p className="mt-4 border border-error px-4 py-3 text-ink">
                The customer has already paid {formatPrice(cancelling.servicePrice)}. Cancelling
                here doesn&apos;t send a refund.
              </p>
            )}
          </>
        )}
      </ConfirmDialog>
    </>
  );
}
