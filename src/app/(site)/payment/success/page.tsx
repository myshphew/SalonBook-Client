import type { Metadata } from "next";
import { Suspense } from "react";
import { PaymentSuccess } from "@/components/payment/payment-success";
import { PrivatePage } from "@/components/site/private-page";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "Payment", robots: { index: false } };

type Props = PageProps<"/payment/success">;

const fallback = <Skeleton className="my-18 h-11 w-80 max-w-full sm:my-24" />;

export default function PaymentSuccessPage({ searchParams }: Props) {
  return (
    <div className="page">
      <Suspense fallback={fallback}>
        <Result searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Result({ searchParams }: Pick<Props, "searchParams">) {
  const { session_id } = await searchParams;
  const sessionId = typeof session_id === "string" ? session_id : "unknown";
  return (
    <PrivatePage
      path={`/payment/success?session_id=${encodeURIComponent(sessionId)}`}
      role="customer"
      fallback={fallback}
    >
      <PaymentSuccess sessionId={sessionId} />
    </PrivatePage>
  );
}
