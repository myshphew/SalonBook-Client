import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AccountBlocked } from "@/components/site/access-messages";
import { signInPath } from "@/lib/return-path";
import { getSession } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <Suspense>
      <SendToOwnDashboard />
    </Suspense>
  );
}

async function SendToOwnDashboard() {
  const session = await getSession();
  if (!session) redirect(signInPath("/dashboard"));
  if (session.user.isBlocked) return <AccountBlocked />;
  redirect(session.user.role === "admin" ? "/dashboard/admin" : "/dashboard/customer");
}
