"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { notify } from "@/components/ui/toast";
import { serviceNameOf, startCheckout, type Appointment } from "@/lib/appointments";

/** Opens Stripe's own payment page. Card details never reach SalonBook. */
export function PayNow({ appointment, size }: { appointment: Appointment; size?: "table" }) {
  const queryClient = useQueryClient();
  const { mutate, reset, isPending, isSuccess } = useMutation({
    mutationFn: () => startCheckout(appointment._id),
    onSuccess: ({ url }) => window.location.assign(url),
    onError: (error) => {
      notify.error(error);
      // It may have been cancelled or paid in the meantime.
      void queryClient.invalidateQueries({ queryKey: ["appointments"] });
    },
  });

  // The Back button can bring this page back exactly as it was left.
  useEffect(() => {
    const onReturn = (event: PageTransitionEvent) => event.persisted && reset();
    window.addEventListener("pageshow", onReturn);
    return () => window.removeEventListener("pageshow", onReturn);
  }, [reset]);

  return (
    <Button
      size={size}
      onClick={() => mutate()}
      // Stays busy until the browser has left for Stripe.
      busy={isPending || isSuccess}
      busyLabel="Opening Stripe"
    >
      <span>
        Pay now<span className="sr-only"> for {serviceNameOf(appointment)}</span>
      </span>
    </Button>
  );
}
