"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";

type NavLinkProps = { href: string; children: React.ReactNode };

function useIsCurrent(href: string) {
  const pathname = usePathname();
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

/** The current page has a 2px underline that sits on the navbar's bottom line. */
export function NavLink({ href, children }: NavLinkProps) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={cx(
        "flex h-full items-center border-b-2 pt-0.5 font-medium transition-colors duration-150 hover:border-aubergine",
        current ? "border-aubergine" : "border-transparent",
      )}
    >
      {children}
    </Link>
  );
}

export function MobileNavLink({ href, children }: NavLinkProps) {
  const current = useIsCurrent(href);
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className="flex min-h-16 items-center justify-between border-b border-line font-heading text-[1.625rem]/8"
    >
      <span className={cx(current && "underline decoration-2 underline-offset-8")}>{children}</span>
    </Link>
  );
}
