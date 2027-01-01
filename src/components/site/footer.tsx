import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { salon } from "@/lib/salon";
import { FooterAccountLinks } from "./footer-account-links";

const links = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Browse services" },
];

const linkClass =
  "inline-flex min-h-11 items-center underline-offset-4 hover:underline sm:min-h-9";

export function Footer() {
  return (
    <footer className="bg-aubergine text-white">
      <div className="page grid gap-12 pt-16 pb-12 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.5fr_1fr] lg:gap-8 lg:pt-24 lg:pb-16">
        <div>
          <Image
            src="/logo/salonbook-logo-small-reversed.svg"
            alt="SalonBook"
            width={212}
            height={32}
            className="h-8 w-auto"
          />
          <p className="mt-6 max-w-xs">
            Choose a salon service, see the price and duration, and request a time. You pay once the
            salon confirms.
          </p>
        </div>

        <nav aria-label="Footer">
          <FooterTitle>Explore</FooterTitle>
          <ul className="mt-3">
            {links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={linkClass}>
                  {link.label}
                </Link>
              </li>
            ))}
            <FooterAccountLinks linkClass={linkClass} />
          </ul>
        </nav>

        <div>
          <FooterTitle>The salon</FooterTitle>
          <dl className="mt-4 grid gap-4">
            <Detail label="Contact" lines={[salon.phone, salon.email]} />
            <Detail label="Address" lines={salon.address} />
            <Detail label="Opening hours" lines={salon.hours} />
          </dl>
        </div>

        <div>
          <FooterTitle>Follow</FooterTitle>
          <ul className="mt-3">
            {salon.social.map((item) => (
              <li key={item.label}>
                <a href={item.href} target="_blank" rel="noreferrer" className={linkClass}>
                  {item.label}
                  <span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="page pb-10">
        <div className="flex flex-wrap justify-between gap-x-8 gap-y-2 border-t border-aubergine-light pt-6 text-sm">
          <p>© 2027 SalonBook</p>
          {salon.isFictional && (
            <p>SalonBook is a fictional salon. The contact details and social links are samples.</p>
          )}
        </div>
      </div>
    </footer>
  );
}

function FooterTitle({ children }: { children: ReactNode }) {
  return <h2 className="text-[1.25rem]/[1.625rem] lg:text-[1.375rem]/[1.75rem]">{children}</h2>;
}

function Detail({ label, lines }: { label: string; lines: string[] }) {
  return (
    <div>
      <dt className="text-sm font-medium">{label}</dt>
      {lines.map((line) => (
        <dd key={line}>{line}</dd>
      ))}
    </div>
  );
}
