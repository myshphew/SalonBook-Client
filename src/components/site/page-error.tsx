"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PageMessage } from "@/components/ui/messages";

/** Shown when a page breaks. The menu around it keeps working. */
export function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <PageMessage title="This page didn't load" action={<Button onClick={retry}>Try again</Button>}>
      Something failed on our side. Try again, or open another page from the menu.
    </PageMessage>
  );
}
