"use client";

import { CircleAlert, CircleCheck } from "lucide-react";
import { Toaster as Sonner, toast } from "sonner";

/** Top right on desktop, top on mobile, and below the navbar so it never covers the menu. */
export function Toaster() {
  return (
    <Sonner
      position="top-right"
      offset={{ top: 88, right: 24 }}
      mobileOffset={{ top: 80, left: 16, right: 16 }}
      closeButton
      icons={{
        success: <CircleCheck size={20} aria-hidden />,
        error: <CircleAlert size={20} aria-hidden />,
      }}
      toastOptions={{ classNames: { toast: "sb-toast" } }}
    />
  );
}

export const notify = {
  success(message: string) {
    // An earlier error is out of date once the action has worked.
    toast.dismiss();
    toast.success(message, { duration: 5000 });
  },
  /** Errors stay until the person closes them. */
  error(error: unknown, fallback = "Something went wrong. Try again.") {
    toast.error(error instanceof Error && error.message ? error.message : fallback, {
      duration: Infinity,
    });
  },
};
