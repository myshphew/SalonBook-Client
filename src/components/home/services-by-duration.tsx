"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useId, useRef, useState, type KeyboardEvent } from "react";
import { ErrorState } from "@/components/ui/messages";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { cx } from "@/lib/cx";
import { formatPrice } from "@/lib/format";
import { servicesQuery, type DurationGroup } from "@/lib/services";

const groups: { id: DurationGroup; label: string }[] = [
  { id: "short", label: "Under 45 min" },
  { id: "medium", label: "45 to 90 min" },
  { id: "long", label: "Over 90 min" },
];

/** Answers with the time first, because that's what the section asks about. */
export function ServicesByDuration() {
  const [selected, setSelected] = useState<DurationGroup>("short");
  const tabs = useRef<Partial<Record<DurationGroup, HTMLButtonElement | null>>>({});
  const id = useId();

  // Arrow keys move between tabs, and Tab goes on to the services.
  function onKeyDown(event: KeyboardEvent) {
    const index = groups.findIndex((group) => group.id === selected);
    const next = {
      ArrowRight: groups[(index + 1) % groups.length],
      ArrowLeft: groups[(index + groups.length - 1) % groups.length],
      Home: groups[0],
      End: groups[groups.length - 1],
    }[event.key];
    if (!next) return;
    event.preventDefault();
    setSelected(next.id);
    tabs.current[next.id]?.focus();
  }

  return (
    <section className="page my-18 sm:my-24 lg:my-32">
      <h2>How long have you got?</h2>
      <div
        role="tablist"
        aria-label="Service duration"
        onKeyDown={onKeyDown}
        className="mt-8 grid grid-cols-3 border-b border-line sm:flex sm:gap-10"
      >
        {groups.map((group) => (
          <button
            key={group.id}
            ref={(element) => {
              tabs.current[group.id] = element;
            }}
            type="button"
            role="tab"
            id={`${id}-${group.id}`}
            aria-selected={selected === group.id}
            aria-controls={`${id}-panel`}
            tabIndex={selected === group.id ? 0 : -1}
            onClick={() => setSelected(group.id)}
            className={cx(
              "-mb-px min-h-14 border-b-2 text-left font-medium transition-colors duration-150 sm:text-lg",
              selected === group.id
                ? "border-aubergine"
                : "border-transparent text-plum-grey hover:border-control-line",
            )}
          >
            {group.label}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-${selected}`}>
        <DurationServices key={selected} duration={selected} />
      </div>
    </section>
  );
}

const tileGrid = "grid gap-x-8 sm:grid-cols-3";

function DurationServices({ duration }: { duration: DurationGroup }) {
  const { data, error, isPending, isPlaceholderData, refetch } = useQuery(
    servicesQuery({ duration, limit: 3 }),
  );

  if (isPending || isPlaceholderData) {
    return (
      <Loading label="Loading services">
        <div className={tileGrid}>
          {groups.map((group) => (
            <div key={group.id} className="pt-10 pb-8">
              <Skeleton className="h-14 w-40" />
              <Skeleton className="mt-6 h-7 w-3/5" />
              <Skeleton className="mt-2 h-5 w-4/5" />
            </div>
          ))}
        </div>
      </Loading>
    );
  }
  if (error) {
    return <ErrorState title="The services didn't load" error={error} onRetry={refetch} className="border-t-0" />;
  }
  if (data.services.length === 0) {
    return <p className="py-12 text-plum-grey">No services of this length right now. Try another time.</p>;
  }

  return (
    <ul className={cx(tileGrid, "divide-y divide-line sm:divide-y-0")}>
      {data.services.map((service) => (
        <li key={service._id}>
          <Link href={`/services/${service._id}`} className="group block pt-8 pb-8 sm:pt-10">
            <p className="font-heading text-5xl/14 lg:text-6xl/16">
              {service.duration}
              <span className="ml-2 text-[1.625rem]/8">min</span>
            </p>
            <h3 className="mt-4 decoration-2 underline-offset-4 wrap-anywhere group-hover:underline sm:mt-6">
              {service.serviceName}
            </h3>
            <p className="mt-1 text-plum-grey">
              {service.category}, <span className="tabular-nums">{formatPrice(service.price)}</span>
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
