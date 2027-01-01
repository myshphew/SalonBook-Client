"use client";

import { useQuery } from "@tanstack/react-query";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { RequestAppointment } from "@/components/appointments/request-appointment";
import { AccountBlocked } from "@/components/site/access-messages";
import { ErrorState, PageMessage } from "@/components/ui/messages";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api";
import { formatDuration, formatPrice } from "@/lib/format";
import { serviceQuery } from "@/lib/services";
import { ServicePhoto } from "./service-photo";

const layoutClass = "mt-6 grid gap-10 lg:grid-cols-2 lg:gap-16";

export function ServiceDetails({ id }: { id: string }) {
  const { data: service, error, isPending, refetch } = useQuery(serviceQuery(id));

  if (isPending) return <ServiceDetailsLoading />;
  if (error) return <ServiceProblem error={error} onRetry={refetch} />;

  return (
    <div className="pt-6 pb-18 sm:pb-24 lg:pt-10 lg:pb-32">
      <BackLink />
      <div className={layoutClass}>
        <div className="cut relative aspect-4/3 bg-neutral-bg lg:sticky lg:top-26 lg:aspect-square lg:self-start">
          <ServicePhoto
            src={service.image}
            name={service.serviceName}
            sizes="(min-width: 80rem) 36rem, (min-width: 64rem) 50vw, 100vw"
            preload
          />
        </div>
        <div>
          <h1 className="wrap-anywhere">{service.serviceName}</h1>
          <p className="lead mt-3 text-plum-grey">{service.category}</p>
          <dl className="mt-8 flex gap-12 border-y border-line py-5">
            <div>
              <dt className="text-sm text-plum-grey">Price</dt>
              <dd className="mt-1 text-2xl/8 font-medium tabular-nums">{formatPrice(service.price)}</dd>
            </div>
            <div>
              <dt className="text-sm text-plum-grey">Estimated duration</dt>
              <dd className="mt-1 text-2xl/8 font-medium tabular-nums">
                {formatDuration(service.duration)}
              </dd>
            </div>
          </dl>
          {/* Keeps the line breaks the salon typed. */}
          <p className="mt-8 max-w-prose wrap-anywhere whitespace-pre-line">{service.description}</p>
          <RequestAppointment serviceId={service._id} />
        </div>
      </div>
    </div>
  );
}

function ServiceProblem({ error, onRetry }: { error: Error; onRetry: () => void }) {
  if (error instanceof ApiError && error.code === "blocked") return <AccountBlocked />;
  if (error instanceof ApiError && error.status === 404) {
    const isInactive = error.code === "inactive";
    return (
      <PageMessage
        title={isInactive ? "This service isn't available" : "We couldn't find that service"}
        href="/services"
        linkLabel="Browse services"
      >
        {isInactive
          ? "The salon isn't offering it right now. Other services are open for requests."
          : "The address may be wrong, or the salon may have removed it."}
      </PageMessage>
    );
  }
  return (
    <div className="py-18 sm:py-24">
      <ErrorState title="The service didn't load" error={error} onRetry={onRetry} />
    </div>
  );
}

function BackLink() {
  return (
    <Link
      href="/services"
      className="-ml-1 inline-flex min-h-11 items-center gap-1 font-medium underline-offset-4 hover:underline"
    >
      <ChevronLeft size={20} aria-hidden />
      Back to services
    </Link>
  );
}

export function ServiceDetailsLoading() {
  return (
    <div className="pt-6 pb-18 sm:pb-24 lg:pt-10 lg:pb-32">
      <BackLink />
      <Loading label="Loading the service">
        <div className={layoutClass}>
          <Skeleton className="cut aspect-4/3 lg:aspect-square" />
          <div>
            <Skeleton className="h-11 w-4/5" />
            <Skeleton className="mt-4 h-7 w-2/5" />
            <Skeleton className="mt-8 h-24" />
            <Skeleton className="mt-8 h-5" />
            <Skeleton className="mt-3 h-5" />
            <Skeleton className="mt-3 h-5 w-3/5" />
          </div>
        </div>
      </Loading>
    </div>
  );
}
