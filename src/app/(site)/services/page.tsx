import type { Metadata } from "next";
import { Suspense } from "react";
import { BrowseServices } from "@/components/services/browse-services";
import { ServiceGridLoading } from "@/components/services/service-card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Browse services",
  description: "Haircuts, color, facials, makeup, nails and massage, each with its price and duration.",
};

export default function ServicesPage() {
  return (
    <div className="page pt-12 pb-18 sm:pt-18 sm:pb-24 lg:pb-32">
      <h1>Browse services</h1>
      <p className="lead mt-4 text-plum-grey">Each one shows its price and how long it takes.</p>
      <Suspense fallback={<BrowseLoading />}>
        <BrowseServices />
      </Suspense>
    </div>
  );
}

function BrowseLoading() {
  return (
    <>
      <div className="mt-10 mb-27 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-[2fr_1fr_1fr] lg:gap-x-8">
        <Skeleton className="col-span-2 mt-7 h-12 lg:col-span-1" />
        <Skeleton className="mt-7 h-12" />
        <Skeleton className="mt-7 h-12" />
      </div>
      <ServiceGridLoading />
    </>
  );
}
