"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { MessagePanel, PageHeader, Panel, TableLoading } from "@/components/dashboard/dashboard-page";
import { ServicePhoto } from "@/components/services/service-photo";
import { Button, ButtonLink } from "@/components/ui/button";
import { DataTable, type Column } from "@/components/ui/data-table";
import { ConfirmDialog } from "@/components/ui/dialog";
import { EmptyState, ErrorState } from "@/components/ui/messages";
import { Pages } from "@/components/ui/pages";
import { StatusBadge } from "@/components/ui/status-badge";
import { notify } from "@/components/ui/toast";
import { formatDuration, formatPrice } from "@/lib/format";
import { readPage } from "@/lib/page-number";
import { adminServicesQuery, deleteService, updateService, type Service } from "@/lib/services";

type Asking = { action: "delete" | "deactivate"; service: Service };

const addButton = (
  <ButtonLink href="/dashboard/admin/services/new">
    <Plus size={20} aria-hidden />
    Add service
  </ButtonLink>
);

export function ManageServices() {
  const page = readPage(useSearchParams());
  const { data, error, isPending, refetch } = useQuery(adminServicesQuery({ page, limit: 10 }));

  return (
    <>
      <PageHeader title="Manage services" action={addButton}>
        Only active services appear on the website and can be requested.
      </PageHeader>
      {isPending ? (
        <TableLoading label="Loading services" />
      ) : error ? (
        <MessagePanel>
          <ErrorState title="The services didn't load" error={error} onRetry={refetch} />
        </MessagePanel>
      ) : data.services.length === 0 ? (
        <MessagePanel>
          <EmptyState title={page > 1 ? "There's nothing on this page" : "No services yet"} action={addButton}>
            {page > 1
              ? "The list is shorter than it was. Go back to the first page."
              : "Add the first one, and customers can request it straight away."}
          </EmptyState>
        </MessagePanel>
      ) : (
        <>
          <ServicesTable services={data.services} />
          <Pages page={page} pages={data.pages} href="/dashboard/admin/services" />
        </>
      )}
    </>
  );
}

function ServicesTable({ services }: { services: Service[] }) {
  const queryClient = useQueryClient();
  const [asking, setAsking] = useState<Asking>();

  // Home and Browse services use the same data, so they refresh too.
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["services"] });

  const changeStatus = useMutation({
    mutationFn: ({ _id, status }: Service) =>
      updateService(_id, { status: status === "active" ? "inactive" : "active" }),
    onSuccess: async (service) => {
      await refresh();
      notify.success(service.status === "active" ? "Service activated" : "Service deactivated");
    },
    onError: (error) => notify.error(error),
    onSettled: () => setAsking(undefined),
  });

  const remove = useMutation({
    mutationFn: ({ _id }: Service) => deleteService(_id),
    onSuccess: async () => {
      await refresh();
      notify.success("Service deleted");
    },
    onError: (error) => notify.error(error),
    onSettled: () => setAsking(undefined),
  });

  const columns: Column<Service>[] = [
    {
      header: "Service",
      hideLabel: true,
      cell: (service) => (
        <div className="flex items-center gap-4">
          <span className="relative block h-12 w-16 shrink-0 bg-neutral-bg">
            <ServicePhoto src={service.image} name="" sizes="4rem" />
          </span>
          <span className="font-medium wrap-anywhere">{service.serviceName}</span>
        </div>
      ),
    },
    { header: "Category", cell: (service) => service.category },
    { header: "Price", numeric: true, cell: (service) => formatPrice(service.price) },
    { header: "Duration", numeric: true, cell: (service) => formatDuration(service.duration) },
    { header: "Status", cell: (service) => <StatusBadge status={service.status} /> },
    {
      header: "Actions",
      hideLabel: true,
      cell: (service) => {
        const isChanging = changeStatus.isPending && changeStatus.variables._id === service._id;
        return (
          <div className="flex flex-wrap gap-x-6 gap-y-1 pt-2 xl:flex-nowrap xl:pt-0">
            <ButtonLink
              href={`/dashboard/admin/services/${service._id}/edit`}
              variant="quiet"
              size="table"
            >
              Update<span className="sr-only"> {service.serviceName}</span>
            </ButtonLink>
            {service.status === "active" ? (
              <Button
                variant="quiet"
                size="table"
                onClick={() => setAsking({ action: "deactivate", service })}
              >
                Deactivate<span className="sr-only"> {service.serviceName}</span>
              </Button>
            ) : (
              <Button
                variant="quiet"
                size="table"
                busy={isChanging}
                busyLabel="Activating"
                onClick={() => changeStatus.mutate(service)}
              >
                <span>
                  Activate<span className="sr-only"> {service.serviceName}</span>
                </span>
              </Button>
            )}
            <Button variant="quiet" size="table" onClick={() => setAsking({ action: "delete", service })}>
              Delete<span className="sr-only"> {service.serviceName}</span>
            </Button>
          </div>
        );
      },
    },
  ];

  const name = asking?.service.serviceName;

  return (
    <>
      <Panel>
        <DataTable
          caption="Services"
          columns={columns}
          rows={services}
          rowKey={(service) => service._id}
        />
      </Panel>
      <ConfirmDialog
        open={asking?.action === "deactivate"}
        onClose={() => setAsking(undefined)}
        onConfirm={() => asking && changeStatus.mutate(asking.service)}
        title={`Deactivate ${name}?`}
        confirmLabel="Deactivate service"
        busyLabel="Deactivating"
        keepLabel="Keep active"
        busy={changeStatus.isPending}
      >
        Customers won&apos;t see it or be able to request it. Appointments that are already requested
        stay as they are.
      </ConfirmDialog>
      <ConfirmDialog
        open={asking?.action === "delete"}
        onClose={() => setAsking(undefined)}
        onConfirm={() => asking && remove.mutate(asking.service)}
        title={`Delete ${name}?`}
        confirmLabel="Delete service"
        busyLabel="Deleting"
        keepLabel="Keep service"
        busy={remove.isPending}
      >
        This can&apos;t be undone. To hide it for a while, deactivate it instead.
      </ConfirmDialog>
    </>
  );
}
