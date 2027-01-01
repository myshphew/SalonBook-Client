import type { Metadata } from "next";
import { ManageServices } from "@/components/admin/manage-services";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Manage services" };

export default function ManageServicesPage() {
  return (
    <PrivatePage path="/dashboard/admin/services" role="admin" fallback={<DashboardLoading />}>
      <ManageServices />
    </PrivatePage>
  );
}
