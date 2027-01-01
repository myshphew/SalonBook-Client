"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { cx } from "@/lib/cx";

/**
 * Shows everything, or one status. These are links, so the choice is part of the
 * address and survives a refresh. Other filters stay, and the list starts again at page 1.
 */
export function FilterTabs<Value extends string>({
  href,
  current,
  options,
}: {
  href: string;
  current: Value | undefined;
  options: Record<Value, string>;
}) {
  const params = useSearchParams();
  const tabs = [["", "All"], ...Object.entries<string>(options)];

  function address(value: string) {
    const query = new URLSearchParams(params);
    query.delete("page");
    if (value) query.set("status", value);
    else query.delete("status");
    return query.size ? `${href}?${query}` : href;
  }

  return (
    <nav aria-label="Filter by status" className="mb-6 border-b border-line">
      <div className="-mb-px flex gap-6 overflow-x-auto">
        {tabs.map(([value, label]) => {
          const isCurrent = value === (current ?? "");
          return (
            <Link
              key={value}
              href={address(value)}
              aria-current={isCurrent ? "page" : undefined}
              className={cx(
                "flex min-h-11 items-center border-b-2 font-medium whitespace-nowrap",
                isCurrent ? "border-aubergine" : "border-transparent text-plum-grey hover:text-ink",
              )}
            >
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
