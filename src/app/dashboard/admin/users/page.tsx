import type { Metadata } from "next";
import { ManageUsers } from "@/components/admin/manage-users";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Manage users" };

export default function ManageUsersPage() {
  return (
    <PrivatePage path="/dashboard/admin/users" role="admin" fallback={<DashboardLoading />}>
      <ManageUsers />
    </PrivatePage>
  );
}
