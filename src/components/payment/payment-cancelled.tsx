"use client";

import { useQuery } from "@tanstack/react-query";
import { PayNow } from "@/components/appointments/pay-now";
import { ButtonLink } from "@/components/ui/button";
import { PageMessage } from "@/components/ui/messages";
import { canPay, ownAppointmentQuery, serviceNameOf } from "@/lib/appointments";
import { formatDate } from "@/lib/format";

/** Works without the appointment too, because nothing was charged either way. */
export function PaymentCancelled({ appointmentId }: { appointmentId: string }) {
  const { data } = useQuery({
    ...ownAppointmentQuery(appointmentId),
    enabled: appointmentId !== "",
    staleTime: 0,
  });
  const payable = data && canPay(data);

  return (
    <PageMessage
      title="Payment cancelled"
      action={
        <div className="flex flex-wrap gap-4">
          {payable && <PayNow appointment={data} />}
          <ButtonLink
            href="/dashboard/customer/appointments"
            variant={payable ? "secondary" : "primary"}
          >
            My appointments
          </ButtonLink>
        </div>
      }
    >
      {payable
        ? `Nothing was charged. ${serviceNameOf(data)} on ${formatDate(data.appointmentDate)} at ${data.timeSlot} is still confirmed, and you can pay whenever you're ready.`
        : data?.paymentStatus === "paid"
          ? "This appointment is already paid, so there's nothing left to pay."
          : "Nothing was charged. My appointments shows where each appointment stands."}
    </PageMessage>
  );
}
