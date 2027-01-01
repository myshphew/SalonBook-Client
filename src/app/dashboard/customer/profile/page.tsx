import type { Metadata } from "next";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { MyProfile } from "@/components/profile/my-profile";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return (
    <PrivatePage path="/dashboard/customer/profile" role="customer" fallback={<DashboardLoading />}>
      <MyProfile />
    </PrivatePage>
  );
}
