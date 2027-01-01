"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { describe, Field, Input, Textarea } from "@/components/ui/field";
import { ErrorState } from "@/components/ui/messages";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { notify } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { requestAppointment, slotsQuery, type Slots } from "@/lib/appointments";
import { useSession } from "@/lib/auth-client";
import { formatDate, nextDay } from "@/lib/format";
import { TimeSlots } from "./time-slots";

/** The server checks the same rules, and that the slot is still free. */
const rules = z.object({
  appointmentDate: z.iso.date("Choose a date."),
  timeSlot: z.string({ error: "Choose a time slot." }).min(1, "Choose a time slot."),
  message: z.string().trim().max(500, "Keep the message to 500 characters or fewer."),
});
type Values = z.infer<typeof rules>;
const fieldNames = Object.keys(rules.shape) as (keyof Values)[];

export function RequestAppointment({ serviceId }: { serviceId: string }) {
  const { data: session } = useSession();
  const [open, setOpen] = useState(false);

  if (session?.user.role === "admin") {
    return (
      <p className="mt-10 border-t border-line pt-5 text-plum-grey">
        You&apos;re signed in as an admin. Only customers can request appointments.
      </p>
    );
  }
  if (!open) {
    return (
      <Button className="mt-10 w-full sm:w-auto" onClick={() => setOpen(true)}>
        Request appointment
      </Button>
    );
  }
  return <RequestPanel serviceId={serviceId} onClose={() => setOpen(false)} />;
}

function RequestPanel({ serviceId, onClose }: { serviceId: string; onClose: () => void }) {
  const { data: first, error, refetch } = useQuery(slotsQuery());

  if (error && !first) {
    return <ErrorState className="mt-10" title="The time slots didn't load" error={error} onRetry={refetch} />;
  }
  return (
    <section aria-labelledby="request-title" className="mt-10 border-t border-line pt-8">
      <h2 id="request-title">Request an appointment</h2>
      {first ? (
        <RequestForm serviceId={serviceId} first={first} onClose={onClose} />
      ) : (
        <Loading label="Loading the time slots">
          <Skeleton className="mt-13 h-12" />
          <Skeleton className="mt-13 h-14" />
          <Skeleton className="mt-13 h-28" />
        </Loading>
      )}
    </section>
  );
}

type RequestFormProps = { serviceId: string; first: Slots; onClose: () => void };

function RequestForm({ serviceId, first, onClose }: RequestFormProps) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const form = useForm<Values>({
    resolver: zodResolver(rules),
    defaultValues: {
      // Late in the day, start from tomorrow.
      appointmentDate: first.slots.some((slot) => slot.status === "free")
        ? first.today
        : nextDay(first.today),
      timeSlot: "",
      message: "",
    },
  });
  const { errors, isSubmitting } = form.formState;
  const date = useWatch({ control: form.control, name: "appointmentDate" });
  const isInRange = date >= first.today && date <= first.lastDate;
  const slots = useQuery({ ...slotsQuery(date), enabled: isInRange });

  const { setFocus } = form;
  useEffect(() => setFocus("appointmentDate"), [setFocus]);

  async function send(values: Values) {
    try {
      await requestAppointment({ ...values, serviceId });
      await queryClient.invalidateQueries({ queryKey: ["appointments"] });
      notify.success("Appointment requested. The salon will confirm it.");
      onClose();
      router.push("/dashboard/customer/appointments");
    } catch (error) {
      notify.error(error, "The request wasn't sent. Try again.");
      if (!(error instanceof ApiError)) return;

      if (error.code === "slot_taken") {
        // The date and message stay. Only the slot has to be chosen again.
        form.setValue("timeSlot", "");
        void queryClient.invalidateQueries({ queryKey: slotsQuery(date).queryKey });
      }
      if (error.code === "inactive") {
        void queryClient.invalidateQueries({ queryKey: ["services"] });
      }
      const field = fieldNames.find((name) => name === error.field);
      if (field) form.setError(field, { message: error.message });
    }
  }

  // Spelled out, because 02/01 means a different day in different countries.
  const dateHint = isInRange && formatDate(date);
  const dateError =
    errors.appointmentDate?.message ??
    (date && !isInRange
      ? date < first.today
        ? "That date has passed. Choose a later one."
        : "Choose a date within the next year."
      : undefined);

  return (
    <form onSubmit={form.handleSubmit(send)} noValidate className="mt-6 grid gap-6">
      <Field id="appointmentDate" label="Date" hint={dateHint} error={dateError}>
        <Input
          type="date"
          min={first.today}
          max={first.lastDate}
          required
          {...describe("appointmentDate", { hint: dateHint, error: dateError })}
          {...form.register("appointmentDate", {
            // A slot chosen for one date may be taken on another.
            onChange: () => {
              form.setValue("timeSlot", "");
              form.clearErrors("timeSlot");
            },
          })}
        />
      </Field>

      <TimeSlots
        slots={isInRange ? slots.data?.slots : []}
        failed={slots.isError}
        onRetry={() => void slots.refetch()}
        error={errors.timeSlot?.message}
        inputProps={form.register("timeSlot")}
      />

      <Field
        id="message"
        label="Message (optional)"
        hint="Anything the salon should know, such as an allergy."
        error={errors.message?.message}
      >
        <Textarea
          rows={3}
          {...describe("message", { hint: true, error: errors.message?.message })}
          {...form.register("message")}
        />
      </Field>

      <p className="text-plum-grey">The salon confirms your request first. You pay after that.</p>
      <div className="flex flex-wrap gap-4">
        <Button type="submit" busy={isSubmitting} busyLabel="Requesting">
          Send request
        </Button>
        <Button variant="secondary" onClick={onClose} disabled={isSubmitting}>
          Close
        </Button>
      </div>
    </form>
  );
}
