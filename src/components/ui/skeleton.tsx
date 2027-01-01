import { cx } from "@/lib/cx";

/** A grey block in the shape of the content it replaces. Size it with classes. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden className={cx("animate-pulse bg-neutral-bg", className)} />;
}

/** Wraps a group of loading blocks and tells screen readers what is loading. */
export function Loading({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="status">
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
