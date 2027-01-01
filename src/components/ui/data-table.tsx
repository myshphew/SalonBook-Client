import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

export type Column<Row> = {
  header: string;
  cell: (row: Row) => ReactNode;
  /** Prices and other numbers align right on desktop. */
  numeric?: boolean;
  /** Hides the label on phones, for cells that explain themselves. */
  hideLabel?: boolean;
  className?: string;
};

type DataTableProps<Row> = {
  /** Describes the table to screen readers. */
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  rowKey: (row: Row) => string;
};

/**
 * Thin dividers on desktop. On smaller screens each row becomes a stacked block
 * with labels. The roles keep it a table for screen readers in both layouts.
 */
export function DataTable<Row>({ caption, columns, rows, rowKey }: DataTableProps<Row>) {
  return (
    <table role="table" className="block w-full bg-white xl:table">
      <caption className="sr-only">{caption}</caption>
      <thead role="rowgroup" className="sr-only xl:not-sr-only xl:table-header-group">
        <tr role="row" className="xl:table-row">
          {columns.map((column) => (
            <th
              key={column.header}
              role="columnheader"
              scope="col"
              className={cx(
                "border-b border-line px-4 py-3 text-sm font-medium whitespace-nowrap text-plum-grey first:pl-6 last:pr-6",
                column.numeric ? "text-right" : "text-left",
              )}
            >
              {column.header}
            </th>
          ))}
        </tr>
      </thead>
      <tbody role="rowgroup" className="block xl:table-row-group">
        {rows.map((row) => (
          <tr
            key={rowKey(row)}
            role="row"
            className="block border-b border-line px-5 py-5 last:border-b-0 sm:px-6 xl:table-row xl:p-0"
          >
            {columns.map((column) => (
              <td
                key={column.header}
                role="cell"
                className={cx(
                  "flex items-start justify-between gap-6 py-1.5 xl:table-cell xl:border-b xl:border-line xl:px-4 xl:py-4 xl:align-middle xl:first:pl-6 xl:last:pr-6",
                  column.numeric && "whitespace-nowrap tabular-nums xl:text-right",
                  column.className,
                )}
              >
                {!column.hideLabel && (
                  <span aria-hidden className="shrink-0 text-sm/6.5 font-medium text-plum-grey xl:hidden">
                    {column.header}
                  </span>
                )}
                <div className={cx(
                    "min-w-0",
                    column.hideLabel ? "w-full" : "text-right",
                    column.numeric ? "xl:text-right" : "xl:text-left",
                  )}>
                  {column.cell(row)}
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
