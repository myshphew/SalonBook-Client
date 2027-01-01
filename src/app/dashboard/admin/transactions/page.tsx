import type { Metadata } from "next";
import { Transactions } from "@/components/admin/transactions";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Transactions" };

export default function TransactionsPage() {
  return (
    <PrivatePage path="/dashboard/admin/transactions" role="admin" fallback={<DashboardLoading />}>
      <Transactions />
    </PrivatePage>
  );
}
