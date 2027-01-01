import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { DashboardNav } from "@/components/dashboard/dashboard-nav";
import { MobileMenu } from "@/components/site/mobile-menu";

/** A sidebar on desktop and a menu on smaller screens. Each page checks who may open it. */
export default function DashboardLayout({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className="min-h-dvh bg-mist lg:grid lg:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-3 focus:left-5 focus:z-40 focus:bg-white focus:px-4 focus:py-2 focus:font-semibold"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-30 bg-aubergine text-white lg:hidden">
        <div className="page flex h-16 items-center justify-between">
          <Logo />
          <MobileMenu label="menu" until="64rem">
            <div className="mx-[calc(-1*var(--page-margin))] flex grow flex-col">
              <Suspense>
                <DashboardNav tone="light" />
              </Suspense>
            </div>
          </MobileMenu>
        </div>
      </header>

      <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-aubergine pb-4 text-white lg:flex">
        <div className="mb-6 flex h-18 shrink-0 items-center px-5">
          <Logo />
        </div>
        <Suspense>
          <DashboardNav tone="dark" />
        </Suspense>
      </aside>

      <main id="content" tabIndex={-1} className="min-w-0 outline-none">
        <div className="page py-10 lg:py-12">{children}</div>
      </main>
    </div>
  );
}

function Logo() {
  return (
    <Link href="/" className="py-1.5">
      <span className="sr-only">SalonBook home</span>
      <Image
        src="/logo/salonbook-logo-small-reversed.svg"
        alt=""
        width={212}
        height={32}
        className="h-8 w-auto lg:h-7"
        preload
      />
    </Link>
  );
}
