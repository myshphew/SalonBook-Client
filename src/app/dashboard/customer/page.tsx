import type { Metadata } from "next";
import { CustomerOverview } from "@/components/dashboard/customer-overview";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <PrivatePage path="/dashboard/customer" role="customer" fallback={<DashboardLoading />}>
      <CustomerOverview />
    </PrivatePage>
  );
}
