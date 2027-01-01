import { cx } from "@/lib/cx";

// Appointment badges are filled and payment badges are outlined,
// so "Confirmed" and "Paid" are easy to tell apart.
const statuses = {
  pending: { label: "Pending", className: "bg-pending-bg text-pending" },
  confirmed: { label: "Confirmed", className: "bg-confirmed-bg text-confirmed" },
  cancelled: { label: "Cancelled", className: "bg-cancelled-bg text-cancelled" },
  active: { label: "Active", className: "bg-confirmed-bg text-confirmed" },
  inactive: { label: "Inactive", className: "bg-neutral-bg text-neutral" },
  blocked: { label: "Blocked", className: "bg-cancelled-bg text-cancelled" },
  paid: { label: "Paid", className: "border border-current bg-white text-confirmed" },
  unpaid: { label: "Unpaid", className: "border border-current bg-white text-neutral" },
  failed: { label: "Failed", className: "border border-current bg-white text-cancelled" },
} as const;

export type Status = keyof typeof statuses;

export function StatusBadge({ status, className }: { status: Status; className?: string }) {
  const { label, className: color } = statuses[status];
  return (
    <span className={cx("inline-block px-2.5 py-1 text-sm font-medium", color, className)}>
      {label}
    </span>
  );
}
