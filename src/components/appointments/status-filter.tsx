"use client";

import Link from "next/link";
import { appointmentStatuses, type AppointmentStatus } from "@/lib/appointments";
import { cx } from "@/lib/cx";

const labels = { pending: "Pending", confirmed: "Confirmed", cancelled: "Cancelled" };

/** Links, so the chosen status is part of the address and survives a refresh. */
export function StatusFilter({ href, current }: { href: string; current?: AppointmentStatus }) {
  return (
    <nav aria-label="Filter by status" className="mb-6 border-b border-line">
      <div className="-mb-px flex gap-6 overflow-x-auto">
        {[undefined, ...appointmentStatuses].map((status) => (
          <Link
            key={status ?? "all"}
            href={status ? `${href}?status=${status}` : href}
            aria-current={status === current ? "page" : undefined}
            className={cx(
              "flex min-h-11 items-center border-b-2 font-medium whitespace-nowrap",
              status === current
                ? "border-aubergine"
                : "border-transparent text-plum-grey hover:text-ink",
            )}
          >
            {status ? labels[status] : "All"}
          </Link>
        ))}
      </div>
    </nav>
  );
}
