"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { describe, Field, FieldError, Input } from "@/components/ui/field";
import { PhotoField } from "@/components/ui/photo-field";
import { notify } from "@/components/ui/toast";
import { emailRule, imageUrlRule, nameRule, passwordRule, passwordRules } from "@/lib/account-rules";
import { forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { cx } from "@/lib/cx";
import { safeReturnPath } from "@/lib/return-path";
import { opensAsPhoto, uploadPhoto } from "@/lib/uploads";
import { OrDivider } from "./auth-page";
import { GoogleButton } from "./google-button";
import { PasswordInput } from "./password-input";
import { useAfterSignIn } from "./use-after-sign-in";
import { useSkipWhenSignedIn } from "./use-skip-when-signed-in";

const rules = z.object({
  name: nameRule,
  email: emailRule,
  password: passwordRule,
  image: z.literal("").or(imageUrlRule),
});

export function SignUpForm() {
  const returnPath = safeReturnPath(useSearchParams().get("next"));
  const afterSignIn = useAfterSignIn(returnPath);
  const [photo, setPhoto] = useState<File>();
  const [formError, setFormError] = useState<string>();

  const form = useForm({
    resolver: zodResolver(rules),
    defaultValues: { name: "", email: "", password: "", image: "" },
  });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;
  const password = useWatch({ control: form.control, name: "password" });

  useSkipWhenSignedIn(returnPath, { paused: isSubmitting || isSubmitSuccessful });

  async function signUp({ image, ...values }: z.infer<typeof rules>) {
    setFormError(undefined);
    if (!photo && image && !(await opensAsPhoto(image))) {
      form.setError(
        "image",
        { message: "That address doesn't open a photo. Check it, or leave it empty." },
        { shouldFocus: true },
      );
      return;
    }
    const { error } = await authClient.signUp.email({
      ...values,
      // A chosen photo wins over a pasted address.
      image: !photo && image ? image : undefined,
    });

    if (error) {
      form.setError("root", {});
      if (error.code?.startsWith("USER_ALREADY_EXISTS")) {
        form.setError(
          "email",
          { message: "This email already has an account. Sign in instead." },
          { shouldFocus: true },
        );
      } else {
        setFormError(
          error.status === 429
            ? "Too many attempts. Wait a minute, then try again."
            : error.code === "INVALID_FIELD" && error.message
              ? error.message
              : "We couldn't create your account. Check your connection, then try again.",
        );
      }
      return;
    }

    if (photo) await savePhoto(photo);
    notify.success("Account created");
    afterSignIn();
  }

  const nameError = errors.name?.message;
  const emailError = errors.email?.message;
  const passwordError = errors.password?.message;
  const imageError = errors.image?.message;

  return (
    <>
      <form onSubmit={form.handleSubmit(signUp)} noValidate className="mt-8 grid gap-6">
        {formError && (
          <div className="border border-error px-4 pt-1 pb-3">
            <FieldError>{formError}</FieldError>
          </div>
        )}
        <Field id="name" label="Full name" error={nameError}>
          <Input autoComplete="name" {...describe("name", { error: nameError })} {...form.register("name")} />
        </Field>
        <Field id="email" label="Email" error={emailError}>
          <Input
            type="email"
            autoComplete="email"
            {...describe("email", { error: emailError })}
            {...form.register("email")}
          />
        </Field>
        <div>
          <Field id="password" label="Password" error={passwordError}>
            <PasswordInput
              autoComplete="new-password"
              {...describe("password", { error: passwordError })}
              {...form.register("password")}
            />
          </Field>
          <PasswordChecklist password={password} />
        </div>

        <fieldset className="grid gap-4 border-t border-line pt-6">
          <legend className="float-left text-sm text-plum-grey">
            A profile photo is optional. Anyone with its link can see it.
          </legend>
          <PhotoField label="Upload a photo" file={photo} onChange={setPhoto} />
          {!photo && (
            <Field id="image" label="Or paste a photo address" error={imageError}>
              <Input
                type="url"
                inputMode="url"
                placeholder="https://"
                {...describe("image", { error: imageError })}
                {...form.register("image")}
              />
            </Field>
          )}
        </fieldset>

        <Button type="submit" className="w-full" busy={isSubmitting} busyLabel="Creating account">
          Sign up
        </Button>
      </form>
      <OrDivider />
      <GoogleButton returnPath={returnPath} />
      <p className="mt-8">
        Already have an account?{" "}
        <Link
          href={returnPath ? `/sign-in?next=${encodeURIComponent(returnPath)}` : "/sign-in"}
          className="font-semibold underline underline-offset-4"
        >
          Sign in
        </Link>
      </p>
    </>
  );
}

/** The account exists by now, so a failed photo shouldn't stop the person. */
async function savePhoto(photo: File) {
  try {
    forgetToken();
    const image = await uploadPhoto("profile", photo);
    const { error } = await authClient.updateUser({ image });
    if (error) throw new Error("The photo didn't save.");
  } catch (error) {
    const reason = error instanceof Error ? error.message : "The photo didn't upload.";
    notify.error(new Error(`Your account is ready, but without a photo. ${reason}`));
  }
}

/** Each rule is ticked as soon as it's met. */
function PasswordChecklist({ password }: { password: string }) {
  return (
    <ul className="mt-3 grid gap-1 text-sm">
      {passwordRules.map((rule) => {
        const met = rule.test(password);
        return (
          <li key={rule.label} className={cx("flex items-center gap-2", met ? "text-confirmed" : "text-plum-grey")}>
            <span
              className={cx(
                "grid size-4 place-items-center border",
                met ? "border-confirmed bg-confirmed text-white" : "border-control-line",
              )}
            >
              {met && <Check size={12} aria-hidden />}
            </span>
            {rule.label}
            <span className="sr-only">{met ? ", done" : ", not yet"}</span>
          </li>
        );
      })}
    </ul>
  );
}
