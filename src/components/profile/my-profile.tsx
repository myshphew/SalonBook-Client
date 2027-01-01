"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { MessagePanel, PageHeader, Panel } from "@/components/dashboard/dashboard-page";
import { Avatar } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { describe, Field, FieldError, Input } from "@/components/ui/field";
import { ErrorState } from "@/components/ui/messages";
import { PhotoField } from "@/components/ui/photo-field";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { notify } from "@/components/ui/toast";
import { imageUrlRule, nameRule, phoneRule } from "@/lib/account-rules";
import { authClient, useSession } from "@/lib/auth-client";
import { opensAsPhoto, uploadPhoto } from "@/lib/uploads";

// The website's server checks these again, and never accepts a role or a blocked status.
const rules = z.object({
  name: nameRule,
  phone: z.literal("").or(phoneRule),
  image: z.literal("").or(imageUrlRule),
});
type Values = z.infer<typeof rules>;
type User = (typeof authClient.$Infer.Session)["user"];

export function MyProfile() {
  const { data: session, error, isPending, refetch } = useSession();
  const user = session?.user;

  return (
    <>
      <PageHeader title="My profile">
        {user?.role === "admin"
          ? "Your own details. Customers don't see them."
          : "How the salon knows who you are, and how to reach you."}
      </PageHeader>
      {user ? (
        <ProfileForm key={user.id} user={user} />
      ) : isPending || !error ? (
        <FormLoading />
      ) : (
        <MessagePanel>
          <ErrorState
            title="Your profile didn't load"
            error={new Error("Check your connection, then try again.")}
            onRetry={() => void refetch()}
          />
        </MessagePanel>
      )}
    </>
  );
}

function ProfileForm({ user }: { user: User }) {
  const [photo, setPhoto] = useState<File>();
  const [photoError, setPhotoError] = useState<string>();
  const [removed, setRemoved] = useState(false);
  const [formError, setFormError] = useState<string>();
  // Kept, so that trying again after an error doesn't upload the same photo twice.
  const [uploaded, setUploaded] = useState<{ file: File; url: string }>();

  const form = useForm<Values>({
    resolver: zodResolver(rules),
    defaultValues: { name: user.name, phone: user.phone ?? "", image: "" },
  });
  const { errors, isSubmitting } = form.formState;
  const currentPhoto = removed ? undefined : user.image;

  /** A new photo, a pasted address, null to remove it, or undefined to leave it alone. */
  async function newImage(pasted: string) {
    if (photo) {
      if (uploaded?.file === photo) return uploaded.url;
      const url = await uploadPhoto("profile", photo);
      setUploaded({ file: photo, url });
      return url;
    }
    return pasted || (removed ? null : undefined);
  }

  async function save({ name, phone, image: pasted }: Values) {
    setFormError(undefined);
    if (!photo && pasted && !(await opensAsPhoto(pasted))) {
      form.setError(
        "image",
        { message: "That address doesn't open a photo. Check it, or upload one." },
        { shouldFocus: true },
      );
      return;
    }

    let image: string | null | undefined;
    try {
      image = await newImage(pasted);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "The photo didn't upload. Try again.");
      notify.error(error, "The photo didn't upload. Try again.");
      return;
    }

    const { error } = await authClient.updateUser({ name, phone: phone || null, image });
    if (error) {
      const message = saveError(error);
      setFormError(message);
      notify.error(new Error(message));
      return;
    }

    // Without this option, React keeps the old inputs and the form stops following them.
    form.reset({ name, phone, image: "" }, { keepFieldsRef: true });
    setPhoto(undefined);
    setRemoved(false);
    notify.success("Profile saved");
  }

  const nameError = errors.name?.message;
  const phoneError = errors.phone?.message;
  const imageError = errors.image?.message;

  return (
    <Panel className="max-w-3xl p-6 sm:p-8">
      <form onSubmit={form.handleSubmit(save)} noValidate className="grid gap-6 sm:grid-cols-2">
        {formError && (
          <div className="border border-error px-4 pt-1 pb-3 sm:col-span-2">
            <FieldError>{formError}</FieldError>
          </div>
        )}
        <div className="grid gap-6 border-b border-line pb-8 sm:col-span-2">
          <PhotoField
            label="Photo"
            file={photo}
            onChange={(file) => {
              setPhoto(file);
              setPhotoError(undefined);
            }}
            onRemoveCurrent={currentPhoto ? () => setRemoved(true) : undefined}
            error={photoError}
            hint="JPG, PNG or WebP, up to 4 MB. Anyone with its link can see it."
            previewClassName="size-24"
            current={<Avatar name={user.name} image={currentPhoto} className="size-24 text-[1.5rem]" />}
          />
          {!photo && (
            <Field id="image" label="Or paste a photo address" error={imageError} className="sm:max-w-md">
              <Input
                type="url"
                inputMode="url"
                placeholder="https://"
                {...describe("image", { error: imageError })}
                {...form.register("image")}
              />
            </Field>
          )}
        </div>
        <Field id="name" label="Full name" error={nameError}>
          <Input autoComplete="name" {...describe("name", { error: nameError })} {...form.register("name")} />
        </Field>
        <Field id="phone" label="Phone number, optional" error={phoneError}>
          <Input
            type="tel"
            autoComplete="tel"
            className="tabular-nums"
            {...describe("phone", { error: phoneError })}
            {...form.register("phone")}
          />
        </Field>
        <Field
          id="email"
          label="Email"
          hint="You sign in with this address, so it can't be changed."
          className="sm:col-span-2"
        >
          <Input
            type="email"
            value={user.email}
            readOnly
            className="read-only:bg-mist read-only:text-plum-grey"
            {...describe("email", { hint: true })}
          />
        </Field>
        <div className="mt-2 border-t border-line pt-6 sm:col-span-2">
          <Button type="submit" busy={isSubmitting} busyLabel="Saving">
            Save changes
          </Button>
        </div>
      </form>
    </Panel>
  );
}

function saveError(error: { status: number; code?: string; message?: string }) {
  if (error.status === 401) return "Your session has ended. Sign in again to save your changes.";
  if (error.status === 429) return "Too many changes at once. Wait a minute, then try again.";
  if (error.code === "INVALID_FIELD" && error.message) return error.message;
  return "Your profile didn't save. Check your connection, then try again.";
}

function FormLoading() {
  return (
    <Loading label="Loading your profile">
      <Panel className="grid max-w-3xl gap-6 p-6 sm:grid-cols-2 sm:p-8">
        <Skeleton className="size-24 sm:col-span-2" />
        <Skeleton className="mt-7 h-12 sm:col-span-2 sm:max-w-md" />
        <Skeleton className="mt-7 h-12" />
        <Skeleton className="mt-7 h-12" />
        <Skeleton className="mt-7 h-12 sm:col-span-2" />
      </Panel>
    </Loading>
  );
}
