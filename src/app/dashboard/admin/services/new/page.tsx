import type { Metadata } from "next";
import { AddService } from "@/components/admin/service-form";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Add service" };

export default function AddServicePage() {
  return (
    <PrivatePage path="/dashboard/admin/services/new" role="admin" fallback={<DashboardLoading />}>
      <AddService />
    </PrivatePage>
  );
}
