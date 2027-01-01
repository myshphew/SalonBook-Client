import type { Metadata } from "next";
import { DashboardLoading, PageHeader } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Overview" };

// The totals come with a later feature.
export default function OverviewPage() {
  return (
    <PrivatePage path="/dashboard/admin" role="admin" fallback={<DashboardLoading />}>
      <PageHeader title="Overview">Add, update and hide the services customers can request.</PageHeader>
      <ButtonLink href="/dashboard/admin/services">Manage services</ButtonLink>
    </PrivatePage>
  );
}
