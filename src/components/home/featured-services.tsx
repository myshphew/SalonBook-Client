"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ServiceGrid, ServiceGridLoading } from "@/components/services/service-card";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { servicesQuery } from "@/lib/services";

export function FeaturedServices() {
  const { data, error, isPending, refetch } = useQuery(servicesQuery({ limit: 6 }));

  return (
    <section className="page mt-18 sm:mt-24 lg:mt-32">
      <div className="mb-10 flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
        <h2>Featured services</h2>
        <Link
          href="/services"
          className="inline-flex min-h-11 items-center font-semibold text-aubergine underline underline-offset-4 hover:decoration-2"
        >
          View all services
        </Link>
      </div>
      {isPending ? (
        <ServiceGridLoading />
      ) : error ? (
        <ErrorState title="The services didn't load" error={error} onRetry={refetch} />
      ) : data.services.length === 0 ? (
        <EmptyState title="No services yet">
          The salon&apos;s services will appear here once they&apos;re added.
        </EmptyState>
      ) : (
        <ServiceGrid services={data.services} />
      )}
    </section>
  );
}
