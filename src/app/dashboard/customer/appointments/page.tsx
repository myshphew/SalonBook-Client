import type { Metadata } from "next";
import { MyAppointments } from "@/components/appointments/my-appointments";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "My appointments" };

export default function MyAppointmentsPage() {
  return (
    <PrivatePage
      path="/dashboard/customer/appointments"
      role="customer"
      fallback={<DashboardLoading />}
    >
      <MyAppointments />
    </PrivatePage>
  );
}
