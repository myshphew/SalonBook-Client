import type { Metadata } from "next";
import { Suspense } from "react";
import { ServiceDetails, ServiceDetailsLoading } from "@/components/services/service-details";
import { PrivatePage } from "@/components/site/private-page";

export const metadata: Metadata = { title: "Service details" };

type Props = PageProps<"/services/[id]">;

export default function ServicePage({ params }: Props) {
  return (
    <div className="page">
      <Suspense fallback={<ServiceDetailsLoading />}>
        <Details params={params} />
      </Suspense>
    </div>
  );
}

async function Details({ params }: Pick<Props, "params">) {
  const { id } = await params;
  return (
    <PrivatePage path={`/services/${id}`} fallback={<ServiceDetailsLoading />}>
      <ServiceDetails id={id} />
    </PrivatePage>
  );
}
