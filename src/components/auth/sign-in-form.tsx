"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { describe, Field, FieldError, Input } from "@/components/ui/field";
import { notify } from "@/components/ui/toast";
import { emailRule } from "@/lib/account-rules";
import { authClient, useSession } from "@/lib/auth-client";
import { safeReturnPath } from "@/lib/return-path";
import { OrDivider } from "./auth-page";
import { GoogleButton } from "./google-button";
import { PasswordInput } from "./password-input";
import { useAfterSignIn } from "./use-after-sign-in";

const rules = z.object({
  email: emailRule,
  password: z.string().min(1, "Enter your password."),
});

/** Better Auth adds ?error= to the address when Google sign-in fails. */
function googleError(code: string) {
  if (code === "account_not_linked" || code === "unable_to_link_account") {
    return "This email already has a password account. Sign in with your password instead.";
  }
  if (code === "ACCOUNT_BLOCKED") {
    return "Your account is blocked. Contact the salon if you think this is a mistake.";
  }
  if (code === "access_denied") return "Google sign-in was cancelled. Try again when you're ready.";
  return "Google sign-in didn't work. Try again, or use your email and password.";
}

export function SignInForm() {
  const params = useSearchParams();
  const router = useRouter();
  const returnPath = safeReturnPath(params.get("next"));
  const googleCode = params.get("error");
  const afterSignIn = useAfterSignIn(returnPath);
  const { data: session } = useSession();
  const [formError, setFormError] = useState<string>();

  const form = useForm({ resolver: zodResolver(rules), defaultValues: { email: "", password: "" } });
  const { errors, isSubmitting, isSubmitSuccessful } = form.formState;

  // Someone who is already signed in doesn't need this page.
  const alreadySignedIn = Boolean(session) && !isSubmitting && !isSubmitSuccessful;
  useEffect(() => {
    if (alreadySignedIn) router.replace((returnPath ?? "/dashboard") as "/dashboard");
  }, [alreadySignedIn, returnPath, router]);

  async function signIn(values: z.infer<typeof rules>) {
    setFormError(undefined);
    const { data, error } = await authClient.signIn.email(values);
    if (error) {
      form.setError("root", {});
      setFormError(signInError(error));
      return;
    }
    notify.success(`Signed in as ${data.user.name}`);
    afterSignIn();
  }

  const topError = formError ?? (googleCode ? googleError(googleCode) : undefined);

  return (
    <>
      <form onSubmit={form.handleSubmit(signIn)} noValidate className="mt-8 grid gap-6">
        {topError && (
          <div className="border border-error px-4 pt-1 pb-3">
            <FieldError>{topError}</FieldError>
          </div>
        )}
        <Field id="email" label="Email" error={errors.email?.message}>
          <Input
            type="email"
            autoComplete="email"
            {...describe("email", { error: errors.email?.message })}
            {...form.register("email")}
          />
        </Field>
        <Field id="password" label="Password" error={errors.password?.message}>
          <PasswordInput
            autoComplete="current-password"
            {...describe("password", { error: errors.password?.message })}
            {...form.register("password")}
          />
        </Field>
        <Button type="submit" className="w-full" busy={isSubmitting} busyLabel="Signing in">
          Sign in
        </Button>
      </form>
      <OrDivider />
      <GoogleButton returnPath={returnPath} />
      <p className="mt-8">
        New to SalonBook?{" "}
        <Link
          href={returnPath ? `/sign-up?next=${encodeURIComponent(returnPath)}` : "/sign-up"}
          className="font-semibold underline underline-offset-4"
        >
          Sign up
        </Link>
      </p>
    </>
  );
}

function signInError(error: { status: number; code?: string; message?: string }) {
  if (error.code === "ACCOUNT_BLOCKED" && error.message) return error.message;
  if (error.status === 429) return "Too many attempts. Wait a minute, then try again.";
  // The same words for a wrong email and a wrong password, so nobody can test which emails exist.
  if (error.status === 401) return "That email and password don't match. Check both and try again.";
  return "We couldn't sign you in. Check your connection, then try again.";
}
