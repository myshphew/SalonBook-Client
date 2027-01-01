"use client";

import { useQuery } from "@tanstack/react-query";
import { useAppointmentAction } from "@/components/appointments/use-appointment-action";
import {
  MessagePanel,
  PageHeader,
  Panel,
  TableLoading,
} from "@/components/dashboard/dashboard-page";
import { Totals, TotalsLoading } from "@/components/dashboard/totals";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { confirmAppointment, serviceNameOf, type Appointment } from "@/lib/appointments";
import { formatDate, formatMoment, formatPrice } from "@/lib/format";
import { adminStatsQuery } from "@/lib/stats";
import { Person } from "./person";

const path = "/dashboard/admin";

export function AdminOverview() {
  const { data, error, isPending, refetch } = useQuery(adminStatsQuery);

  return (
    <>
      <PageHeader title="Overview">The salon in numbers, and the requests that need an answer.</PageHeader>
      {isPending ? (
        <div className="grid gap-10">
          <TotalsLoading count={6} perRow={3} />
          <TableLoading label="Loading the newest requests" rows={3} />
        </div>
      ) : error ? (
        <MessagePanel>
          <ErrorState title="The overview didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : (
        <>
          <Totals
            perRow={3}
            items={[
              { label: "Registered customers", value: data.customers, href: `${path}/users` },
              { label: "Active services", value: data.activeServices, href: `${path}/services` },
              { label: "Successful payments", value: data.payments, href: `${path}/transactions` },
              { label: "Appointment requests", value: data.appointments.total, href: `${path}/appointments` },
              {
                label: "Pending",
                value: data.appointments.pending,
                href: `${path}/appointments?status=pending`,
              },
              {
                label: "Confirmed",
                value: data.appointments.confirmed,
                href: `${path}/appointments?status=confirmed`,
              },
            ]}
          />
          <section aria-labelledby="newest" className="mt-12">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-x-8">
              <h2 id="newest">Newest pending requests</h2>
              {data.newest.length > 0 && (
                <ButtonLink href={`${path}/appointments?status=pending`} variant="quiet" size="table">
                  See all pending
                </ButtonLink>
              )}
            </div>
            {data.newest.length > 0 ? (
              <NewestRequests appointments={data.newest} />
            ) : (
              <MessagePanel>
                <EmptyState title="Every request has an answer">
                  New ones appear here as soon as a customer sends them.
                </EmptyState>
              </MessagePanel>
            )}
          </section>
        </>
      )}
    </>
  );
}

function NewestRequests({ appointments }: { appointments: Appointment[] }) {
  const confirm = useAppointmentAction(confirmAppointment, "Appointment confirmed");

  const columns: Column<Appointment>[] = [
    { header: "Customer", cell: ({ customer }) => <Person person={customer} /> },
    { header: "Service", cell: serviceNameOf },
    {
      header: "Date and time",
      cell: ({ appointmentDate, timeSlot }) => (
        <span className="tabular-nums">
          <span className="whitespace-nowrap">{formatDate(appointmentDate, "short")}</span>, {timeSlot}
        </span>
      ),
    },
    { header: "Price", numeric: true, cell: ({ servicePrice }) => formatPrice(servicePrice) },
    {
      header: "Requested",
      cell: ({ createdAt }) => (
        <span className="text-sm whitespace-nowrap tabular-nums">{formatMoment(createdAt, "short")}</span>
      ),
    },
    {
      header: "Actions",
      hideLabel: true,
      cell: (appointment) => (
        <Button
          variant="quiet"
          size="table"
          busy={confirm.isPending && confirm.variables._id === appointment._id}
          busyLabel="Confirming"
          onClick={() => confirm.mutate(appointment)}
        >
          <span>
            Confirm
            <span className="sr-only">
              , {serviceNameOf(appointment)} for {appointment.customer?.name ?? "a deleted account"}
            </span>
          </span>
        </Button>
      ),
    },
  ];

  return (
    <Panel>
      <DataTable
        caption="Newest pending requests"
        columns={columns}
        rows={appointments}
        rowKey={({ _id }) => _id}
      />
    </Panel>
  );
}
