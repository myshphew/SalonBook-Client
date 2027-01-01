import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/components/auth/auth-page";
import { SignUpForm } from "@/components/auth/sign-up-form";

export const metadata: Metadata = { title: "Sign up" };

export default function SignUpPage() {
  return (
    <AuthPage
      title="Sign up"
      intro="Create an account to request appointments. You pay only after the salon confirms."
      photo="/photos/sign-up.jpg"
    >
      <Suspense fallback={<div className="min-h-160" />}>
        <SignUpForm />
      </Suspense>
    </AuthPage>
  );
}
