import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { NavbarMenu } from "./navbar-menu";

export function Navbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-5 focus:z-10 focus:bg-white focus:px-4 focus:py-2 focus:font-semibold"
      >
        Skip to content
      </a>
      <div className="page flex h-16 items-center justify-between gap-6 lg:h-18">
        <Link href="/" className="shrink-0 py-1.5">
          <span className="sr-only">SalonBook home</span>
          <Image
            src="/logo/salonbook-logo-small.svg"
            alt=""
            width={212}
            height={32}
            className="h-8 w-auto"
            priority
          />
        </Link>
        <Suspense>
          <NavbarMenu />
        </Suspense>
      </div>
    </header>
  );
}
