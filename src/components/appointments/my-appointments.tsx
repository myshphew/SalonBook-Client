"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MessagePanel, PageHeader, Panel, TableLoading } from "@/components/dashboard/dashboard-page";
import { ServicePhoto } from "@/components/services/service-photo";
import { Button, ButtonLink } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/dialog";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
import { StatusBadge } from "@/components/ui/status-badge";
import { readPage } from "@/lib/address";
import {
  cancelOwnAppointment,
  canPay,
  ownAppointmentsQuery,
  readStatus,
  serviceNameOf,
  statusLabels,
  type Appointment,
} from "@/lib/appointments";
import { formatDate, formatMoment, formatPrice } from "@/lib/format";
import { AppointmentDetails } from "./appointment-details";
import { PayNow } from "./pay-now";
import { useAppointmentAction } from "./use-appointment-action";

const path = "/dashboard/customer/appointments";

export function MyAppointments() {
  const params = useSearchParams();
  const status = readStatus(params);
  const page = readPage(params);
  const { data, error, isPending, refetch } = useQuery(ownAppointmentsQuery({ status, page }));

  return (
    <>
      <PageHeader title="My appointments">
        You can cancel a request while it&apos;s pending, and pay once the salon confirms it.
      </PageHeader>
      <FilterTabs href={path} current={status} options={statusLabels} />
      {isPending ? (
        <TableLoading label="Loading your appointments" rows={3} />
      ) : error ? (
        <MessagePanel>
          <ErrorState title="Your appointments didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : data.appointments.length === 0 ? (
        <MessagePanel>
          {status || page > 1 ? (
            <EmptyState
              title={status ? `No ${status} appointments` : "There's nothing on this page"}
              action={
                <ButtonLink href={path} variant="secondary">
                  Show all appointments
                </ButtonLink>
              }
            >
              Your other appointments are in the full list.
            </EmptyState>
          ) : (
            <EmptyState
              title="No appointments yet"
              action={<ButtonLink href="/services">Browse services</ButtonLink>}
            >
              Choose a service and request a time. It appears here straight away.
            </EmptyState>
          )}
        </MessagePanel>
      ) : (
        <>
          <AppointmentList appointments={data.appointments} />
          <Pages page={page} pages={data.pages} href={path} />
        </>
      )}
    </>
  );
}

function AppointmentList({ appointments }: { appointments: Appointment[] }) {
  const [viewing, setViewing] = useState<Appointment>();
  const [cancelling, setCancelling] = useState<Appointment>();
  const cancel = useAppointmentAction(cancelOwnAppointment, "Request cancelled", () =>
    setCancelling(undefined),
  );

  return (
    <>
      <Panel>
        <ul className="divide-y divide-line">
          {appointments.map((appointment) => (
            <AppointmentItem
              key={appointment._id}
              appointment={appointment}
              onView={() => setViewing(appointment)}
              onCancel={() => setCancelling(appointment)}
            />
          ))}
        </ul>
      </Panel>
      <AppointmentDetails appointment={viewing} onClose={() => setViewing(undefined)} />
      <ConfirmDialog
        open={Boolean(cancelling)}
        onClose={() => setCancelling(undefined)}
        onConfirm={() => cancelling && cancel.mutate(cancelling)}
        title="Cancel this request?"
        confirmLabel="Cancel request"
        busyLabel="Cancelling"
        keepLabel="Keep request"
        busy={cancel.isPending}
      >
        {cancelling && (
          <>
            {serviceNameOf(cancelling)} on {formatDate(cancelling.appointmentDate)} at{" "}
            {cancelling.timeSlot}. Someone else can then take that time slot.
          </>
        )}
      </ConfirmDialog>
    </>
  );
}

function AppointmentItem({
  appointment,
  onView,
  onCancel,
}: {
  appointment: Appointment;
  onView: () => void;
  onCancel: () => void;
}) {
  const { service } = appointment;
  const name = serviceNameOf(appointment);
  const date = formatDate(appointment.appointmentDate);
  const forReaders = <span className="sr-only">, {`${name} on ${date}`}</span>;

  return (
    <li className="grid grid-cols-[5rem_minmax(0,1fr)] gap-x-5 gap-y-4 p-5 sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-x-6 sm:p-6 xl:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)_auto] xl:items-center xl:gap-x-8">
      <div className="relative aspect-square self-start bg-neutral-bg sm:row-span-3 sm:aspect-4/3 xl:row-span-1">
        {service && <ServicePhoto src={service.image} name="" sizes="9rem" />}
      </div>
      <div>
        <h2 className="text-[1.25rem]/[1.625rem] wrap-anywhere lg:text-[1.375rem]/[1.75rem]">{name}</h2>
        {service && <p className="mt-1 text-plum-grey">{service.category}</p>}
        <p className="mt-1 text-sm text-plum-grey">Requested {formatMoment(appointment.createdAt)}</p>
      </div>
      <div className="col-span-2 tabular-nums sm:col-span-1">
        <p className="font-medium">
          {date}, {appointment.timeSlot}
        </p>
        <p>{formatPrice(appointment.servicePrice)}</p>
      </div>
      <div className="col-span-2 sm:col-span-1 xl:w-52">
        <div className="flex flex-wrap gap-2">
          <StatusBadge status={appointment.status} />
          <StatusBadge status={appointment.paymentStatus} />
        </div>
        {canPay(appointment) && (
          <div className="mt-4">
            <PayNow appointment={appointment} size="table" />
          </div>
        )}
        <div className="mt-2 flex flex-wrap gap-x-6">
          <Button variant="quiet" size="table" onClick={onView}>
            <span>View details{forReaders}</span>
          </Button>
          {appointment.status === "pending" && (
            <Button variant="quiet" size="table" onClick={onCancel}>
              <span>Cancel request{forReaders}</span>
            </Button>
          )}
        </div>
      </div>
    </li>
  );
}
