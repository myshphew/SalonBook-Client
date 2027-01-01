"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MessagePanel, PageHeader, Panel } from "@/components/dashboard/dashboard-page";
import { ServicePhoto } from "@/components/services/service-photo";
import { Button, ButtonLink } from "@/components/ui/button";
import { describe, Field, Input, Select, Textarea } from "@/components/ui/field";
import { ErrorState } from "@/components/ui/messages";
import { PhotoField } from "@/components/ui/photo-field";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { notify } from "@/components/ui/toast";
import { ApiError } from "@/lib/api";
import { categories, createService, serviceQuery, updateService, type Service } from "@/lib/services";
import { uploadPhoto } from "@/lib/uploads";

// The same rules as on the server, which checks them again.
const rules = z.object({
  serviceName: z
    .string()
    .trim()
    .min(2, "Enter the service name.")
    .max(80, "Keep the name to 80 characters or fewer."),
  category: z.enum(categories, { error: "Choose a category." }),
  description: z
    .string()
    .trim()
    .min(10, "Describe the service in at least 10 characters.")
    .max(1000, "Keep the description to 1,000 characters or fewer."),
  price: z
    .number({ error: "Enter the price as a number." })
    .positive("Enter a price above zero.")
    .min(0.5, "The lowest price is $0.50, because Stripe can't charge less.")
    .max(10_000, "Enter a price of $10,000 or less.")
    .refine((price) => Number(price.toFixed(2)) === price, "Use two decimals at most."),
  duration: z
    .number({ error: "Enter the duration in minutes." })
    .int("Enter whole minutes.")
    .positive("Enter a duration above zero.")
    .max(600, "Enter 600 minutes or less."),
  status: z.enum(["active", "inactive"]),
});
type Values = z.infer<typeof rules>;
const fieldNames = Object.keys(rules.shape) as (keyof Values)[];

export function AddService() {
  return (
    <>
      <PageHeader title="Add service">
        Customers can request it as soon as it&apos;s saved as Active.
      </PageHeader>
      <ServiceForm />
    </>
  );
}

export function UpdateService({ id }: { id: string }) {
  // Always starts from the saved version, never from an old copy.
  const { data, error, isPending, isFetchedAfterMount, refetch } = useQuery({
    ...serviceQuery(id),
    refetchOnWindowFocus: false,
  });

  return (
    <>
      <PageHeader title="Update service">
        A new price applies to new requests only. Earlier ones keep their price.
      </PageHeader>
      {isPending || (!isFetchedAfterMount && !error) ? (
        <FormLoading />
      ) : error ? (
        <MessagePanel>
          <ErrorState
            title={error instanceof ApiError && error.status === 404 ? "Service not found" : "The service didn't load"}
            error={error}
            onRetry={refetch}
          />
        </MessagePanel>
      ) : (
        <ServiceForm service={data} />
      )}
    </>
  );
}

function ServiceForm({ service }: { service?: Service }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [photo, setPhoto] = useState<File>();
  const [photoError, setPhotoError] = useState<string>();
  // Kept, so that trying again after an error doesn't upload the same photo twice.
  const [uploaded, setUploaded] = useState<{ file: File; url: string }>();

  const form = useForm<Values>({
    resolver: zodResolver(rules),
    defaultValues: {
      serviceName: service?.serviceName ?? "",
      category: service?.category ?? ("" as Values["category"]),
      description: service?.description ?? "",
      price: service?.price,
      duration: service?.duration,
      status: service?.status ?? "active",
    },
  });
  const { errors, isSubmitting } = form.formState;

  const needsPhoto = !service && !photo;
  const askForPhoto = () => setPhotoError(needsPhoto ? "Upload a photo of the service." : undefined);

  async function save(values: Values) {
    askForPhoto();
    if (needsPhoto) return;

    try {
      let image: string | undefined;
      if (photo) {
        image = uploaded?.file === photo ? uploaded.url : await uploadPhoto("service", photo);
        setUploaded({ file: photo, url: image });
      }
      if (service) await updateService(service._id, { ...values, ...(image && { image }) });
      else if (image) await createService({ ...values, image });

      await queryClient.invalidateQueries({ queryKey: ["services"] });
      notify.success(service ? "Service updated" : "Service added");
      router.push("/dashboard/admin/services");
    } catch (error) {
      const field = error instanceof ApiError ? error.field : undefined;
      const message = error instanceof Error ? error.message : undefined;
      const known = fieldNames.find((name) => name === field);
      if (field === "image") setPhotoError(message);
      else if (known) form.setError(known, { message }, { shouldFocus: true });
      notify.error(error, "The service didn't save. Try again.");
    }
  }

  const problem = (name: keyof Values) => errors[name]?.message;

  return (
    <Panel className="max-w-3xl p-6 sm:p-8">
      <form
        onSubmit={form.handleSubmit(save, askForPhoto)}
        noValidate
        className="grid gap-6 sm:grid-cols-2"
      >
        <Field id="serviceName" label="Service name" error={problem("serviceName")} className="sm:col-span-2">
          <Input
            autoComplete="off"
            {...describe("serviceName", { error: problem("serviceName") })}
            {...form.register("serviceName")}
          />
        </Field>
        <Field id="category" label="Category" error={problem("category")}>
          <Select {...describe("category", { error: problem("category") })} {...form.register("category")}>
            <option value="" disabled>
              Choose a category
            </option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </Field>
        <Field id="status" label="Status" error={problem("status")}>
          <Select {...describe("status", { error: problem("status") })} {...form.register("status")}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </Select>
        </Field>
        <Field id="price" label="Price in US dollars" error={problem("price")}>
          <Input
            type="number"
            inputMode="decimal"
            step="0.01"
            min="0.5"
            className="tabular-nums"
            {...describe("price", { error: problem("price") })}
            {...form.register("price", { valueAsNumber: true })}
          />
        </Field>
        <Field id="duration" label="Estimated duration in minutes" error={problem("duration")}>
          <Input
            type="number"
            inputMode="numeric"
            step="5"
            min="1"
            className="tabular-nums"
            {...describe("duration", { error: problem("duration") })}
            {...form.register("duration", { valueAsNumber: true })}
          />
        </Field>
        <Field
          id="description"
          label="Description"
          hint="Cards show the first two lines, so start with what matters most."
          error={problem("description")}
          className="sm:col-span-2"
        >
          <Textarea
            rows={5}
            {...describe("description", { hint: true, error: problem("description") })}
            {...form.register("description")}
          />
        </Field>
        <div className="sm:col-span-2">
          <PhotoField
            label="Photo"
            file={photo}
            onChange={(file) => {
              setPhoto(file);
              setPhotoError(undefined);
            }}
            error={photoError}
            hint="JPG, PNG or WebP, up to 4 MB. A wide photo works best."
            previewClassName="h-24 w-32"
            current={
              service && (
                <span className="relative block h-24 w-32 shrink-0 bg-neutral-bg">
                  <ServicePhoto src={service.image} name="Current photo" sizes="8rem" />
                </span>
              )
            }
          />
        </div>
        <div className="mt-2 flex flex-wrap gap-4 border-t border-line pt-6 sm:col-span-2">
          <Button type="submit" busy={isSubmitting} busyLabel="Saving">
            {service ? "Save changes" : "Add service"}
          </Button>
          <ButtonLink href="/dashboard/admin/services" variant="secondary">
            Cancel
          </ButtonLink>
        </div>
      </form>
    </Panel>
  );
}

function FormLoading() {
  return (
    <Loading label="Loading the service">
      <Panel className="grid max-w-3xl gap-6 p-6 sm:grid-cols-2 sm:p-8">
        <Skeleton className="mt-7 h-12 sm:col-span-2" />
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton key={index} className="mt-7 h-12" />
        ))}
        <Skeleton className="mt-7 h-36 sm:col-span-2" />
        <Skeleton className="mt-7 h-24 w-32" />
      </Panel>
    </Loading>
  );
}
