import { ButtonLink } from "@/components/ui/button";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { cx } from "@/lib/cx";
import { formatDuration, formatPrice } from "@/lib/format";
import type { Service } from "@/lib/services";
import { ServicePhoto } from "./service-photo";

/** One across on phones, two on tablets and three on desktop. */
const gridClass = "grid gap-x-5 gap-y-12 sm:grid-cols-2 sm:gap-x-6 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-16";

export function ServiceGrid({ services, busy }: { services: Service[]; busy?: boolean }) {
  return (
    <ul className={cx(gridClass, "transition-opacity duration-150", busy && "opacity-60")}>
      {services.map((service) => (
        <li key={service._id} className="flex">
          <ServiceCard service={service} />
        </li>
      ))}
    </ul>
  );
}

function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="relative flex w-full flex-col">
      <div className="relative aspect-4/3 overflow-hidden bg-neutral-bg">
        <ServicePhoto
          src={service.image}
          name={service.serviceName}
          sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw"
        />
      </div>
      <h3 className="mt-5 wrap-anywhere">{service.serviceName}</h3>
      <p className="mt-1 text-plum-grey">
        {service.category}, {formatDuration(service.duration)}
      </p>
      <p className="mt-3 line-clamp-2">{service.description}</p>
      <div className="mt-auto flex items-center justify-between gap-4 pt-5">
        <p className="text-lg/6 font-medium tabular-nums">{formatPrice(service.price)}</p>
        {/* The link's area covers the whole card. */}
        <ButtonLink
          href={`/services/${service._id}`}
          variant="secondary"
          size="table"
          className="after:absolute after:inset-0"
        >
          View details
          <span className="sr-only">: {service.serviceName}</span>
        </ButtonLink>
      </div>
    </article>
  );
}

export function ServiceGridLoading({ count = 6 }: { count?: number }) {
  return (
    <Loading label="Loading services">
      <div className={gridClass}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index}>
            <Skeleton className="aspect-4/3" />
            <Skeleton className="mt-5 h-7 w-3/5" />
            <Skeleton className="mt-2 h-5 w-2/5" />
            <Skeleton className="mt-4 h-5" />
            <Skeleton className="mt-2 h-5 w-4/5" />
            <div className="mt-5 flex items-center justify-between">
              <Skeleton className="h-6 w-14" />
              <Skeleton className="h-11 w-28 lg:h-10" />
            </div>
          </div>
        ))}
      </div>
    </Loading>
  );
}
