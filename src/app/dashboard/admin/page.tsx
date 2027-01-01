import type { Metadata } from "next";
import { AdminOverview } from "@/components/admin/admin-overview";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <PrivatePage path="/dashboard/admin" role="admin" fallback={<DashboardLoading />}>
      <AdminOverview />
    </PrivatePage>
  );
}
