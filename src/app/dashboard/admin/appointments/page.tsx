import type { Metadata } from "next";
import { ManageAppointments } from "@/components/admin/manage-appointments";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Manage appointments" };

export default function ManageAppointmentsPage() {
  return (
    <PrivatePage path="/dashboard/admin/appointments" role="admin" fallback={<DashboardLoading />}>
      <ManageAppointments />
    </PrivatePage>
  );
}
