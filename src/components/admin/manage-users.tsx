"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Row } from "@/components/appointments/appointment-details";
import {
  MessagePanel,
  PageHeader,
  Panel,
  TableLoading,
} from "@/components/dashboard/dashboard-page";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ConfirmDialog, Dialog } from "@/components/ui/dialog";
import { FilterTabs } from "@/components/ui/filter-tabs";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
import { SearchBox } from "@/components/ui/search-box";
import { Loading, Skeleton } from "@/components/ui/skeleton";
import { StatusBadge } from "@/components/ui/status-badge";
import { notify } from "@/components/ui/toast";
import { readPage, readSearch } from "@/lib/address";
import { formatMoment } from "@/lib/format";
import {
  customerQuery,
  customersQuery,
  customerStatusLabels,
  setBlocked,
  type Customer,
  type CustomerStatus,
} from "@/lib/users";

const path = "/dashboard/admin/users";

const statusOf = ({ isBlocked }: Customer) => (isBlocked ? "blocked" : "active");

/** Reads ?status= from the address, and ignores anything that isn't a status. */
const readStatus = (params: URLSearchParams) =>
  (Object.keys(customerStatusLabels) as CustomerStatus[]).find((key) => key === params.get("status"));

export function ManageUsers() {
  const params = useSearchParams();
  const search = readSearch(params);
  const status = readStatus(params);
  const page = readPage(params);
  const { data, error, isPending, refetch } = useQuery(
    customersQuery({ search: search || undefined, status, page }),
  );
  const isFiltered = Boolean(search || status || page > 1);

  return (
    <>
      <PageHeader title="Manage users">
        Everyone who has registered as a customer. Blocking someone signs them out at once.
      </PageHeader>
      <SearchBox label="Search by name or email" value={search} className="mb-4 max-w-md" />
      <FilterTabs href={path} current={status} options={customerStatusLabels} />
      {isPending ? (
        <TableLoading label="Loading customers" />
      ) : error ? (
        <MessagePanel>
          <ErrorState title="The customers didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : data.users.length === 0 ? (
        <MessagePanel>
          <EmptyState
            title={isFiltered ? "No customers match" : "No customers yet"}
            action={
              isFiltered && (
                <ButtonLink href={path} variant="secondary">
                  Show all customers
                </ButtonLink>
              )
            }
          >
            {isFiltered
              ? "Try a shorter name, or look at all customers."
              : "When someone signs up, they appear here."}
          </EmptyState>
        </MessagePanel>
      ) : (
        <>
          <CustomersTable customers={data.users} />
          <Pages page={page} pages={data.pages} href={path} />
        </>
      )}
    </>
  );
}

function CustomersTable({ customers }: { customers: Customer[] }) {
  const queryClient = useQueryClient();
  const [viewing, setViewing] = useState<Customer>();
  const [blocking, setBlocking] = useState<Customer>();

  const change = useMutation({
    mutationFn: ({ _id, isBlocked }: Customer) => setBlocked(_id, !isBlocked),
    onSuccess: ({ name, isBlocked }) =>
      notify.success(isBlocked ? `${name} is blocked` : `${name} can sign in again`),
    onError: (error) => notify.error(error),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ["users"] });
      setBlocking(undefined);
    },
  });

  const columns: Column<Customer>[] = [
    {
      header: "Customer",
      hideLabel: true,
      cell: ({ name, image }) => (
        <div className="flex items-center gap-4">
          <Avatar name={name} image={image} className="size-12" />
          <span className="font-medium wrap-anywhere">{name}</span>
        </div>
      ),
    },
    { header: "Email", cell: ({ email }) => <span className="wrap-anywhere">{email}</span> },
    {
      header: "Joined",
      cell: ({ createdAt }) => (
        <span className="text-sm whitespace-nowrap tabular-nums">
          {createdAt ? formatMoment(createdAt, "short") : "Unknown"}
        </span>
      ),
    },
    { header: "Status", cell: (customer) => <StatusBadge status={statusOf(customer)} /> },
    {
      header: "Actions",
      hideLabel: true,
      cell: (customer) => (
        <div className="flex flex-wrap gap-x-6 pt-2 xl:flex-nowrap xl:pt-0">
          <Button variant="quiet" size="table" onClick={() => setViewing(customer)}>
            <span>
              View details<span className="sr-only"> of {customer.name}</span>
            </span>
          </Button>
          <Button
            variant="quiet"
            size="table"
            busy={customer.isBlocked && change.isPending && change.variables._id === customer._id}
            busyLabel="Unblocking"
            onClick={() => (customer.isBlocked ? change.mutate(customer) : setBlocking(customer))}
          >
            <span>
              {customer.isBlocked ? "Unblock" : "Block"}
              <span className="sr-only"> {customer.name}</span>
            </span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <>
      <Panel>
        <DataTable caption="Customers" columns={columns} rows={customers} rowKey={({ _id }) => _id} />
      </Panel>
      <Dialog
        open={Boolean(viewing)}
        onClose={() => setViewing(undefined)}
        title={viewing?.name ?? ""}
        wide
        actions={
          <Button variant="secondary" onClick={() => setViewing(undefined)}>
            Close
          </Button>
        }
      >
        {viewing && <CustomerDetails customer={viewing} />}
      </Dialog>
      <ConfirmDialog
        open={Boolean(blocking)}
        onClose={() => setBlocking(undefined)}
        onConfirm={() => blocking && change.mutate(blocking)}
        title={`Block ${blocking?.name ?? "this customer"}?`}
        confirmLabel="Block customer"
        busyLabel="Blocking"
        keepLabel="Keep access"
        busy={change.isPending}
      >
        They&apos;re signed out at once, and can&apos;t sign in, request appointments or pay. Their
        appointments stay as they are, and you can unblock them at any time.
      </ConfirmDialog>
    </>
  );
}

/** The table already has most of this. Only the totals have to load. */
function CustomerDetails({ customer }: { customer: Customer }) {
  const { data, error, refetch } = useQuery(customerQuery(customer._id));
  const { name, email, phone, image, createdAt } = data ?? customer;

  return (
    <>
      <Avatar name={name} image={image} className="mb-6 size-24 text-[1.5rem]" />
      <dl className="grid divide-y divide-line border-y border-line">
        <Row label="Email">
          <span className="wrap-anywhere">{email}</span>
        </Row>
        <Row label="Phone">{phone || <span className="text-plum-grey">No phone number</span>}</Row>
        <Row label="Joined">{createdAt ? formatMoment(createdAt) : "Unknown"}</Row>
        <Row label="Status">
          <StatusBadge status={statusOf(data ?? customer)} />
        </Row>
        {data && (
          <>
            <Row label="Requests">{data.appointments.total}</Row>
            <Row label="Pending">{data.appointments.pending}</Row>
            <Row label="Confirmed">{data.appointments.confirmed}</Row>
            <Row label="Cancelled">{data.appointments.cancelled}</Row>
          </>
        )}
      </dl>
      {!data && !error && (
        <Loading label="Loading the appointment totals">
          <Skeleton className="mt-4 h-40" />
        </Loading>
      )}
      {error && !data && (
        <ErrorState
          className="border-t-0"
          title="The appointment totals didn't load"
          error={error}
          onRetry={refetch}
        />
      )}
    </>
  );
}
