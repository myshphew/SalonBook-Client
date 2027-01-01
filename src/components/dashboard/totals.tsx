import Link from "next/link";
import { Panel } from "@/components/dashboard/dashboard-page";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { cx } from "@/lib/cx";

export type Total = {
  label: string;
  value: number;
  /** Where the numbers come from. The whole card opens it. */
  href: string;
};

const columns = { 4: "lg:grid-cols-4", 3: "lg:grid-cols-3" };
// One grey background shows through the 1px gaps, so the lines never double up.
const gridClass = "grid grid-cols-2 gap-px bg-line";

export function Totals({ items, perRow }: { items: Total[]; perRow: keyof typeof columns }) {
  return (
    <Panel>
      <dl className={cx(gridClass, columns[perRow])}>
        {items.map(({ label, value, href }) => (
          <div
            key={label}
            className="relative flex flex-col-reverse justify-end gap-1 bg-white p-5 transition-colors duration-150 hover:bg-mist sm:p-6"
          >
            <dt className="text-plum-grey">
              <Link href={href} className="after:absolute after:inset-0">
                {label}
              </Link>
            </dt>
            <dd className="text-[2rem]/[2.25rem] font-medium tabular-nums lg:text-[2.25rem]/[2.5rem]">
              {value.toLocaleString("en-US")}
            </dd>
          </div>
        ))}
      </dl>
    </Panel>
  );
}

export function TotalsLoading({ count, perRow }: { count: number; perRow: keyof typeof columns }) {
  return (
    <Loading label="Loading the totals">
      <Panel>
        <div className={cx(gridClass, columns[perRow])}>
          {Array.from({ length: count }, (_, index) => (
            <div key={index} className="bg-white p-5 sm:p-6">
              <Skeleton className="h-9 w-14 lg:h-10" />
              <Skeleton className="mt-2 h-5 w-28 max-w-full" />
            </div>
          ))}
        </div>
      </Panel>
    </Loading>
  );
}
