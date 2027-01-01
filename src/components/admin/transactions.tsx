"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import {
  MessagePanel,
  PageHeader,
  Panel,
  TableLoading,
} from "@/components/dashboard/dashboard-page";
import { ButtonLink } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
import { StatusBadge } from "@/components/ui/status-badge";
import { readPage } from "@/lib/address";
import { formatDate, formatMoment, formatPrice } from "@/lib/format";
import { shortSessionId, transactionsQuery, type Transaction } from "@/lib/transactions";
import { Person } from "./person";

const path = "/dashboard/admin/transactions";

const columns: Column<Transaction>[] = [
  { header: "Customer", className: "xl:w-60", cell: ({ customer }) => <Person person={customer} /> },
  {
    header: "Service",
    cell: ({ service }) => (
      <span className="wrap-anywhere">{service?.serviceName ?? "Deleted service"}</span>
    ),
  },
  {
    header: "Appointment",
    cell: ({ appointmentDate, timeSlot }) =>
      appointmentDate ? (
        <>
          <span className="block whitespace-nowrap tabular-nums">{formatDate(appointmentDate, "short")}</span>
          <span className="block tabular-nums">{timeSlot}</span>
        </>
      ) : (
        "Deleted"
      ),
  },
  { header: "Amount", numeric: true, cell: ({ amount }) => formatPrice(amount) },
  { header: "Currency", cell: ({ currency }) => currency.toUpperCase() },
  {
    header: "Stripe session",
    cell: ({ stripeSessionId }) => (
      <span className="tabular-nums" title={stripeSessionId}>
        {shortSessionId(stripeSessionId)}
      </span>
    ),
  },
  { header: "Payment", cell: ({ status }) => <StatusBadge status={status} /> },
  {
    header: "Date",
    cell: ({ createdAt }) => (
      <span className="text-sm whitespace-nowrap tabular-nums">{formatMoment(createdAt, "short")}</span>
    ),
  },
];

/** Read only. Payments come from Stripe, and nobody can change them here. */
export function Transactions() {
  const page = readPage(useSearchParams());
  const { data, error, isPending, refetch } = useQuery(transactionsQuery(page));

  return (
    <>
      <PageHeader title="Transactions">
        Every payment that Stripe has reported, newest first. They can&apos;t be edited.
      </PageHeader>
      {isPending ? (
        <TableLoading label="Loading transactions" />
      ) : error ? (
        <MessagePanel>
          <ErrorState title="The transactions didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : data.transactions.length === 0 ? (
        <MessagePanel>
          {page > 1 ? (
            <EmptyState
              title="There's nothing on this page"
              action={<ButtonLink href={path}>See the first page</ButtonLink>}
            >
              The list is shorter than this page number.
            </EmptyState>
          ) : (
            <EmptyState title="No payments yet">
              When a customer pays for a confirmed appointment, it appears here.
            </EmptyState>
          )}
        </MessagePanel>
      ) : (
        <>
          <Panel>
            <DataTable
              caption="Transactions"
              columns={columns}
              rows={data.transactions}
              rowKey={({ _id }) => _id}
            />
          </Panel>
          <Pages page={page} pages={data.pages} href={path} />
        </>
      )}
    </>
  );
}
