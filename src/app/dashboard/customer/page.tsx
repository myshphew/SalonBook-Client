import type { Metadata } from "next";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Overview" };

// Temporary. The totals come with a later feature.
export default function OverviewPage() {
  return (
    <PrivatePage path="/dashboard/customer" role="customer" fallback={null}>
      <h1 className="py-18">Overview</h1>
    </PrivatePage>
  );
}
