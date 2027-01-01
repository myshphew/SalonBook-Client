import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth/auth-page";
import { SignInForm } from "@/components/auth/sign-in-form";

export const metadata: Metadata = { title: "Sign in" };

export default function SignInPage() {
  return (
    <AuthPage
      title="Sign in"
      intro="Request appointments, and see where each one stands."
      photo="/photos/sign-in.jpg"
    >
      <Suspense fallback={<div className="min-h-120" />}>
        <SignInForm />
      </Suspense>
    </AuthPage>
  );
}
