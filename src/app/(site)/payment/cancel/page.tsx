import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentCancelled } from "@/components/payment/payment-cancelled";
import { PrivatePage } from "@/components/site/private-page";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Payment cancelled", robots: { index: false } };

type Props = PageProps<"/payment/cancel">;

const fallback = <Skeleton className="my-18 h-11 w-80 max-w-full sm:my-24" />;

export default function PaymentCancelPage({ searchParams }: Props) {
  return (
    <div className="page">
      <Suspense fallback={fallback}>
        <Result searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Result({ searchParams }: Pick<Props, "searchParams">) {
  const { appointment } = await searchParams;
  const id = typeof appointment === "string" ? appointment : "";
  return (
    <PrivatePage
      path={`/payment/cancel?appointment=${encodeURIComponent(id)}`}
      role="customer"
      fallback={fallback}
    >
      <PaymentCancelled appointmentId={id} />
    </PrivatePage>
  );
}
