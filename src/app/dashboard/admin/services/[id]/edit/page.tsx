import type { Metadata } from "next";
import { Suspense } from "react";
import { UpdateService } from "@/components/admin/service-form";
import { DashboardLoading } from "@/components/dashboard/dashboard-page";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Update service" };

type Props = PageProps<"/dashboard/admin/services/[id]/edit">;

export default function UpdateServicePage({ params }: Props) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <Update params={params} />
    </Suspense>
  );
}

async function Update({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return (
    <PrivatePage
      path={`/dashboard/admin/services/${id}/edit`}
      role="admin"
      fallback={<DashboardLoading />}
    >
      <UpdateService id={id} />
    </PrivatePage>
  );
}
