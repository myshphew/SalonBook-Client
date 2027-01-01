"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

/** Sign in and Sign up, or Dashboard for someone who is already signed in. */
export function FooterAccountLinks({ linkClass }: { linkClass: string }) {
  const { data: session } = useSession();
  const links = session
    ? [{ href: "/dashboard", label: "Dashboard" }]
    : [
        { href: "/sign-in", label: "Sign in" },
        { href: "/sign-up", label: "Sign up" },
      ];

  return links.map((link) => (
    <li key={link.href}>
      <Link href={link.href} className={linkClass}>
        {link.label}
      </Link>
    </li>
  ));
}
