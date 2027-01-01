"use client";

import { PageError } from "@/components/site/page-error";

type ErrorProps = { error: unknown; retry: () => void };

export default function SiteError(props: ErrorProps) {
  return (
    <div className="page">
      <PageError {...props} />
    </div>
  );
}
