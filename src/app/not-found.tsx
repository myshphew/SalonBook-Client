import type { Metadata } from "next";
import { SiteShell } from "@/components/site/site-shell";
import { PageMessage } from "@/components/ui/messages";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <SiteShell>
      <div className="page">
        <PageMessage title="We couldn't find that page" href="/" linkLabel="Go to Home">
          The address may be mistyped, or the page may have moved.
        </PageMessage>
      </div>
    </SiteShell>
  );
}
