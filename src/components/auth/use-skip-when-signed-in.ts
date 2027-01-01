"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { notify } from "@/components/ui/toast";
import { forgetToken } from "@/lib/api";
import { authClient, useSession } from "@/lib/auth-client";

/**
 * Someone who is already signed in doesn't need this page. The browser only remembers
 * a session, and it may have ended since: it expired, or the salon blocked the account.
 * So ask the server before leaving. Otherwise the private page sends them straight back here.
 */
export function useSkipWhenSignedIn(returnPath: string | undefined, { paused }: { paused: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: remembered, refetch } = useSession();
  const userId = remembered?.user.id;

  useEffect(() => {
    if (!userId || paused) return;
    let left = false;

    void authClient.getSession().then(({ data, error }) => {
      if (left || error) return;
      if (data) {
        router.replace((returnPath ?? "/dashboard") as "/dashboard");
        return;
      }
      forgetToken();
      queryClient.clear();
      void refetch();
      notify.error(new Error("Your session has ended. Sign in again to continue."));
    });
    return () => {
      left = true;
    };
  }, [userId, paused, returnPath, router, queryClient, refetch]);
}
