"use client";

import { useQuery } from "@tanstack/react-query";
import { Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useRef, useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/field";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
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
  const page = Number(params.get("page"));
  return {
    search: params.get("search")?.trim().slice(0, 80) ?? "",
    // Anything the address gets wrong is ignored.
    category: category && categories.includes(category) ? category : undefined,
    sort: sorts.find((item) => item.value === sort)?.value ?? "newest",
    page: Number.isInteger(page) && page >= 1 && page <= 1000 ? page : 1,
  };
}

/** Changes the address without loading the page again. */
function setFilter(changes: Record<string, string>, { replace = false } = {}) {
  const params = new URLSearchParams(window.location.search);
  for (const [name, value] of Object.entries(changes)) {
    if (value) params.set(name, value);
    else params.delete(name);
  }
  // A new filter starts at the first page.
  params.delete("page");
  const address = params.size ? `/services?${params}` : "/services";
  if (replace) window.history.replaceState(null, "", address);
  else window.history.pushState(null, "", address);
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
        <SearchBox value={search} className="col-span-2 lg:col-span-1" />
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

/** Searches shortly after the last letter, and follows the address when it changes elsewhere. */
function SearchBox({ value, className }: { value: string; className?: string }) {
  const [text, setText] = useState(value);
  const [sent, setSent] = useState(value);
  const [previous, setPrevious] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Back, Forward and "Clear filters" change the address, so the box follows.
  if (value !== previous) {
    setPrevious(value);
    if (value !== sent) {
      setText(value);
      setSent(value);
    }
  }

  function send(next: string) {
    clearTimeout(timer.current);
    setSent(next.trim());
    setFilter({ search: next.trim() }, { replace: true });
  }

  return (
    <form
      role="search"
      className={className}
      onSubmit={(event) => {
        event.preventDefault();
        send(text);
      }}
    >
      <Field id="search" label="Search by name">
        <div className="relative">
          <Search
            size={20}
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-plum-grey"
          />
          <Input
            id="search"
            type="search"
            value={text}
            maxLength={80}
            autoComplete="off"
            className="pl-12 [&::-webkit-search-cancel-button]:appearance-none"
            onChange={(event) => {
              const next = event.target.value;
              setText(next);
              clearTimeout(timer.current);
              timer.current = setTimeout(() => send(next), 300);
            }}
          />
        </div>
      </Field>
    </form>
  );
}
