"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { PageMessage } from "@/components/ui/messages";
import { belleza, figtree } from "./fonts";
import "./globals.css";

/** The last resort, for an error in the root layout itself. */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en" className={`${belleza.variable} ${figtree.variable}`}>
      <body>
        <main className="page">
          <PageMessage title="SalonBook didn't load" action={<Button onClick={retry}>Try again</Button>}>
            Something failed on our side. Try again in a moment.
          </PageMessage>
        </main>
      </body>
    </html>
  );
}
