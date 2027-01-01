"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { notify } from "@/components/ui/toast";
import { forgetToken } from "@/lib/api";
import { authClient } from "@/lib/auth-client";

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return async () => {
    const { error } = await authClient.signOut();
    if (error) {
      notify.error(new Error("We couldn't log you out. Check your connection, then try again."));
      return;
    }
    // Leave nothing behind for the next person on this device.
    forgetToken();
    queryClient.clear();
    router.replace("/");
    router.refresh();
    notify.success("Logged out");
  };
}
