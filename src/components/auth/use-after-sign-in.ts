"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { forgetToken } from "@/lib/api";

/** Clears what the last person saw, then opens the page this person wanted. */
export function useAfterSignIn(returnPath: string | undefined) {
  const router = useRouter();
  const queryClient = useQueryClient();

  return () => {
    forgetToken();
    queryClient.clear();
    // The dashboard sends each role to its own overview.
    router.replace((returnPath ?? "/dashboard") as "/dashboard");
    router.refresh();
  };
}
