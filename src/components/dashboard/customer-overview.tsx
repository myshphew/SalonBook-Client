"use client";

import { useQuery } from "@tanstack/react-query";
import { PayNow } from "@/components/appointments/pay-now";
import { MessagePanel, PageHeader, Panel } from "@/components/dashboard/dashboard-page";
import { Totals, TotalsLoading } from "@/components/dashboard/totals";
import { ServicePhoto } from "@/components/services/service-photo";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { canPay, serviceNameOf, type Appointment } from "@/lib/appointments";
import { formatDate, formatPrice } from "@/lib/format";
import { customerStatsQuery } from "@/lib/stats";

const path = "/dashboard/customer/appointments";

export function CustomerOverview() {
  const { data, error, isPending, refetch } = useQuery(customerStatsQuery);

  return (
    <>
      <PageHeader title="Overview">What comes next, and where your requests stand.</PageHeader>
      {isPending ? (
        <div className="grid gap-8">
          <NextLoading />
          <TotalsLoading count={4} perRow={4} />
        </div>
      ) : error ? (
        <MessagePanel>
          <ErrorState title="Your overview didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : (
        <div className="grid gap-8">
          {data.next ? <Next appointment={data.next} /> : <NothingNext />}
          <Totals
            perRow={4}
            items={[
              { label: "Appointment requests", value: data.appointments.total, href: path },
              { label: "Pending", value: data.appointments.pending, href: `${path}?status=pending` },
              { label: "Confirmed", value: data.appointments.confirmed, href: `${path}?status=confirmed` },
              { label: "Cancelled", value: data.appointments.cancelled, href: `${path}?status=cancelled` },
            ]}
          />
        </div>
      )}
    </>
  );
}

const nextClass = "grid border-l-4 border-l-coral md:grid-cols-[16rem_minmax(0,1fr)]";

/** Coral marks the one thing on the page that is the customer's own. */
function Next({ appointment }: { appointment: Appointment }) {
  const { service, status, paymentStatus } = appointment;
  return (
    <Panel className={nextClass}>
      <div className="relative aspect-video bg-neutral-bg md:aspect-auto md:min-h-60">
        {service && <ServicePhoto src={service.image} name="" sizes="(min-width: 48rem) 16rem, 100vw" />}
      </div>
      <div className="p-5 sm:p-8">
        <h2>Your next appointment</h2>
        <p className="mt-3 text-[1.125rem]/[1.75rem] font-medium tabular-nums">
          {formatDate(appointment.appointmentDate)}, {appointment.timeSlot}
        </p>
        <p className="text-plum-grey">
          <span className="wrap-anywhere">{serviceNameOf(appointment)}</span>,{" "}
          {formatPrice(appointment.servicePrice)}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <StatusBadge status={status} />
          <StatusBadge status={paymentStatus} />
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2">
          {canPay(appointment) && <PayNow appointment={appointment} />}
          <ButtonLink href={path} variant="quiet">
            My appointments
          </ButtonLink>
        </div>
      </div>
    </Panel>
  );
}

function NothingNext() {
  return (
    <MessagePanel>
      <EmptyState
        title="Nothing coming up"
        action={<ButtonLink href="/services">Browse services</ButtonLink>}
      >
        Choose a service and request a time. It appears here until the day comes.
      </EmptyState>
    </MessagePanel>
  );
}

function NextLoading() {
  return (
    <Loading label="Loading your next appointment">
      <Panel className={nextClass}>
        <Skeleton className="aspect-video md:aspect-auto md:min-h-60" />
        <div className="p-5 sm:p-8">
          <Skeleton className="h-8 w-64 max-w-full" />
          <Skeleton className="mt-4 h-6 w-56 max-w-full" />
          <Skeleton className="mt-2 h-5 w-40" />
          <Skeleton className="mt-5 h-8 w-44" />
        </div>
      </Panel>
    </Loading>
  );
}
