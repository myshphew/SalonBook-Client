"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { ErrorState } from "@/components/ui/messages";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { categories, categoriesQuery, servicesPath } from "@/lib/services";

/** A text list, so it doesn't look like a second row of cards. */
export function ServiceCategories() {
  const { data, error, isPending, refetch } = useQuery(categoriesQuery);

  return (
    <section className="mt-18 bg-mist py-18 sm:mt-24 sm:py-24 lg:mt-32 lg:py-32">
      <div className="page lg:grid lg:grid-cols-[1fr_2fr] lg:gap-8">
        <h2 className="max-w-64">Find a service by category</h2>
        <div className="mt-8 lg:mt-0">
          {isPending ? (
            <Loading label="Loading categories">
              {categories.map((name) => (
                <div key={name} className="flex h-18 items-center justify-between border-t border-line lg:h-22">
                  <Skeleton className="h-8 w-56" />
                  <Skeleton className="h-6 w-6" />
                </div>
              ))}
            </Loading>
          ) : error ? (
            <ErrorState title="The categories didn't load" error={error} onRetry={refetch} />
          ) : (
            <ul className="border-b border-line">
              {data.map((category) => (
                <li key={category.name} className="border-t border-line">
                  <Link
                    href={servicesPath({ category: category.name })}
                    className="group flex min-h-18 items-center justify-between gap-6 py-4 lg:min-h-22"
                  >
                    <span className="font-heading text-[1.625rem]/8 decoration-2 underline-offset-8 group-hover:underline lg:text-4xl/11">
                      {category.name}
                    </span>
                    <span className="text-lg/6 tabular-nums">
                      {category.count}
                      <span className="sr-only"> {category.count === 1 ? "service" : "services"}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
