"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PageMessage } from "@/components/ui/messages";

export default function SiteError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="page">
      <PageMessage title="This page didn't load" action={<Button onClick={retry}>Try again</Button>}>
        Something failed on our side. Your appointments and payments aren&apos;t affected.
      </PageMessage>
    </div>
  );
}
