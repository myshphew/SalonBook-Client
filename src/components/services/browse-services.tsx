"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/field";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
import { SearchBox } from "@/components/ui/search-box";
import { readPage, readSearch, setFilter } from "@/lib/address";
import { categories, servicesQuery, type Category, type ServiceSort } from "@/lib/services";
import { ServiceGrid, ServiceGridLoading } from "./service-card";

const sorts: { value: ServiceSort; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
];

/** The address holds every filter, so a view survives a refresh and can be shared. */
function useFilters() {
  const params = useSearchParams();
  const category = params.get("category") as Category | null;
  const sort = params.get("sort") as ServiceSort | null;
  return {
    search: readSearch(params),
    // Anything the address gets wrong is ignored.
    category: category && categories.includes(category) ? category : undefined,
    sort: sorts.find((item) => item.value === sort)?.value ?? "newest",
    page: readPage(params),
  };
}

export function BrowseServices() {
  const filters = useFilters();
  const { search, category, sort, page } = filters;
  const { data, error, isPending, isPlaceholderData, refetch } = useQuery(
    servicesQuery({ ...filters, search: search || undefined }),
  );
  const isFiltered = Boolean(search || category);

  return (
    <>
      <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-6 lg:grid-cols-[2fr_1fr_1fr] lg:gap-x-8">
        <SearchBox label="Search by name" value={search} className="col-span-2 lg:col-span-1" />
        <Field id="category" label="Category">
          <Select
            id="category"
            value={category ?? ""}
            onChange={(event) => setFilter({ category: event.target.value })}
          >
            <option value="">All categories</option>
            {categories.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </Field>
        <Field id="sort" label="Sort by">
          <Select
            id="sort"
            value={sort}
            onChange={(event) =>
              setFilter({ sort: event.target.value === "newest" ? "" : event.target.value })
            }
          >
            {sorts.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <h2 className="sr-only">Services</h2>
      <div className="mt-8 mb-8 flex min-h-11 flex-wrap items-center justify-between gap-x-6">
        <p role="status" className="text-plum-grey">
          {data && `${data.total} ${data.total === 1 ? "service" : "services"}`}
        </p>
        {isFiltered && data?.total !== 0 && (
          <Button variant="quiet" size="table" onClick={() => setFilter({ search: "", category: "" })}>
            Clear filters
          </Button>
        )}
      </div>

      {isPending ? (
        <ServiceGridLoading />
      ) : error ? (
        <ErrorState title="The services didn't load" error={error} onRetry={refetch} />
      ) : data.services.length > 0 ? (
        <>
          <ServiceGrid services={data.services} busy={isPlaceholderData} />
          <Pages page={page} pages={data.pages} href="/services" />
        </>
      ) : data.total > 0 ? (
        <EmptyState
          title="There's nothing on this page"
          action={<ButtonLink href="/services">See all services</ButtonLink>}
        >
          The list is shorter than it was. Start again from the first page.
        </EmptyState>
      ) : isFiltered ? (
        <EmptyState
          title="No services match"
          action={
            <Button onClick={() => setFilter({ search: "", category: "" })}>Clear filters</Button>
          }
        >
          Try a shorter name, or look in another category.
        </EmptyState>
      ) : (
        <EmptyState
          title="No services yet"
          action={
            <Link href="/" className="font-semibold underline underline-offset-4">
              Go to Home
            </Link>
          }
        >
          The salon&apos;s services will appear here once they&apos;re added.
        </EmptyState>
      )}
    </>
  );
}
