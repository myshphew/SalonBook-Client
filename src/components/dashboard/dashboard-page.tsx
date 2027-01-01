import type { ReactNode } from "react";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { cx } from "@/lib/cx";

/** The title at the top of a dashboard page, with one main button if the page has one. */
export function PageHeader({
  title,
  children,
  action,
}: {
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-x-8 gap-y-5 lg:mb-10">
      <div>
        <h1>{title}</h1>
        {children && <p className="mt-2 max-w-prose text-plum-grey">{children}</p>}
      </div>
      {action}
    </div>
  );
}

/** A white block with a thin line, on the dashboard's grey background. */
export function Panel({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx("border border-line bg-white", className)}>{children}</div>;
}

/** Messages have their own lines, so they only need the white background. */
export function MessagePanel({ children }: { children: ReactNode }) {
  return <Panel className="px-6 *:border-y-0 sm:px-8">{children}</Panel>;
}

export function TableLoading({ label, rows = 5 }: { label: string; rows?: number }) {
  return (
    <Loading label={label}>
      <Panel className="divide-y divide-line">
        {Array.from({ length: rows }, (_, index) => (
          <div key={index} className="flex items-center gap-4 px-6 py-5">
            <Skeleton className="h-12 w-16" />
            <Skeleton className="h-5 w-48" />
            <Skeleton className="ml-auto hidden h-5 w-24 sm:block" />
            <Skeleton className="hidden h-5 w-24 sm:block" />
          </div>
        ))}
      </Panel>
    </Loading>
  );
}

/** Shown while the page checks who is signed in. */
export function DashboardLoading() {
  return (
    <>
      <Skeleton className="mb-10 h-11 w-64" />
      <TableLoading label="Loading the page" />
    </>
  );
}
