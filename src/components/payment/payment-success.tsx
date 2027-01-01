"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Row } from "@/components/appointments/appointment-details";
import { ButtonLink } from "@/components/ui/button";
import { ErrorState, PageMessage } from "@/components/ui/messages";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { notify } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { checkoutQuery, serviceNameOf, type Appointment } from "@/lib/appointments";
import { formatDate, formatPrice } from "@/lib/format";

const appointmentsPath = "/dashboard/customer/appointments";

/**
 * Coming back from Stripe proves nothing, so this page only reads what the signed
 * webhook has saved. It asks again until the appointment is Paid.
 */
export function PaymentSuccess({ sessionId }: { sessionId: string }) {
  const queryClient = useQueryClient();
  const [isSlow, setIsSlow] = useState(false);
  const { data, error, refetch } = useQuery({
    ...checkoutQuery(sessionId),
    staleTime: 0,
    refetchInterval: ({ state }) =>
      state.data?.paymentStatus === "paid" || state.error ? false : isSlow ? 5000 : 2000,
  });
  const isPaid = data?.paymentStatus === "paid";

  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), 20_000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isPaid) return;
    notify.success("Payment received");
    // The lists still say Unpaid.
    void queryClient.invalidateQueries({
      queryKey: ["appointments"],
      predicate: ({ queryKey }) => queryKey[1] !== "checkout",
    });
  }, [isPaid, queryClient]);

  if (isPaid) return <Paid appointment={data} />;

  if (error instanceof ApiError && error.status === 404) {
    return (
      <PageMessage
        title="We couldn't find that payment"
        href={appointmentsPath}
        linkLabel="My appointments"
      >
        The address may be incomplete. My appointments shows what has been paid.
      </PageMessage>
    );
  }
  if (error && !data) {
    return (
      <div className="py-18 sm:py-24">
        <ErrorState title="We couldn't check the payment" error={error} onRetry={refetch} />
      </div>
    );
  }
  return isSlow ? <TakingLonger /> : <Confirming />;
}

function Confirming() {
  return (
    <div className="py-18 sm:py-24">
      <h1>Confirming your payment</h1>
      <p className="lead mt-4 text-plum-grey">
        This usually takes a few seconds. The page updates by itself.
      </p>
      <div className="mt-10 max-w-2xl">
        <Loading label="Waiting for Stripe to confirm the payment">
          <div className="grid divide-y divide-line border-y border-line">
            {["w-48", "w-40", "w-16", "w-20"].map((width) => (
              <div key={width} className="grid grid-cols-[6rem_1fr] gap-6 py-4 sm:grid-cols-[10rem_1fr]">
                <Skeleton className="h-5 w-16" />
                <Skeleton className={`h-5 ${width}`} />
              </div>
            ))}
          </div>
        </Loading>
      </div>
    </div>
  );
}

function TakingLonger() {
  return (
    <div role="status">
      <PageMessage
        title="This is taking longer than usual"
        href={appointmentsPath}
        linkLabel="My appointments"
      >
        Stripe is still confirming your payment. Please don&apos;t pay again. The appointment shows as
        Paid as soon as the confirmation arrives.
      </PageMessage>
    </div>
  );
}

function Paid({ appointment }: { appointment: Appointment }) {
  return (
    <div className="py-18 sm:py-24">
      <div role="status">
        <h1>Payment received</h1>
        <p className="lead mt-4 text-plum-grey">Your appointment is confirmed and paid.</p>
      </div>
      <dl className="mt-10 max-w-2xl divide-y divide-line border-y border-line">
        <Row label="Service">{serviceNameOf(appointment)}</Row>
        <Row label="Date">{formatDate(appointment.appointmentDate)}</Row>
        <Row label="Time">{appointment.timeSlot}</Row>
        <Row label="Amount">{formatPrice(appointment.servicePrice)}</Row>
      </dl>
      <div className="mt-10 flex flex-wrap gap-4">
        <ButtonLink href={appointmentsPath}>My appointments</ButtonLink>
        <ButtonLink href="/services" variant="secondary">
          Browse services
        </ButtonLink>
      </div>
    </div>
  );
}
