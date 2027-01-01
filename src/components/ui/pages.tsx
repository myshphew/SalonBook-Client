"use client";

import { useSearchParams } from "next/navigation";
import { cx } from "@/lib/cx";
import { ButtonLink } from "./button";

/** Real links, so each page has its own address. Hidden when everything fits on one. */
export function Pages({ page, pages, href }: { page: number; pages: number; href: string }) {
  const params = useSearchParams();
  if (pages <= 1) return null;

  function address(next: number) {
    const query = new URLSearchParams(params);
    if (next === 1) query.delete("page");
    else query.set("page", String(next));
    return query.size ? `${href}?${query}` : href;
  }

  return (
    <nav aria-label="Pages" className="mt-16 flex items-center justify-between gap-4 border-t border-line pt-6">
      <div className={cx(page <= 1 && "invisible")}>
        <ButtonLink href={address(Math.max(1, page - 1))} variant="secondary" size="table">
          Previous
        </ButtonLink>
      </div>
      <p className="text-plum-grey tabular-nums">
        Page {page} of {pages}
      </p>
      <div className={cx(page >= pages && "invisible")}>
        <ButtonLink href={address(Math.min(pages, page + 1))} variant="secondary" size="table">
          Next
        </ButtonLink>
      </div>
    </nav>
  );
}
