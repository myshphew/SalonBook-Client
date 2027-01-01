import type { Metadata } from "next";
import { DashboardLoading, PageHeader } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Overview" };

// The totals come with a later feature.
export default function OverviewPage() {
  return (
    <PrivatePage path="/dashboard/customer" role="customer" fallback={<DashboardLoading />}>
      <PageHeader title="Overview">Your appointments will appear here.</PageHeader>
      <ButtonLink href="/services">Browse services</ButtonLink>
    </PrivatePage>
  );
}
