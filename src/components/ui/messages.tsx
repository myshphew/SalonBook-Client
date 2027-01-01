import type { ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Button, ButtonLink } from "./button";

type MessageProps = {
  title: string;
  children: ReactNode;
  action?: ReactNode;
  className?: string;
};

/** One line saying what belongs here, and one button to start. */
export function EmptyState({ title, children, action, className }: MessageProps) {
  return (
    <div className={cx("border-y border-line py-12 sm:py-16", className)}>
      <h3>{title}</h3>
      <p className="mt-2 max-w-prose text-plum-grey">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

/** Shown when one section fails. The rest of the page keeps working. */
export function ErrorState({
  title,
  error,
  onRetry,
  className,
}: {
  title: string;
  error?: unknown;
  onRetry: () => void;
  className?: string;
}) {
  return (
    <div role="alert" className={cx("border-y border-line py-12 sm:py-16", className)}>
      <h3>{title}</h3>
      <p className="mt-2 max-w-prose text-plum-grey">
        {error instanceof Error && error.message
          ? error.message
          : "Check your connection, then try again."}
      </p>
      <Button variant="secondary" className="mt-6" onClick={onRetry}>
        Try again
      </Button>
    </div>
  );
}

/** A full page with a title, one line and one button. */
export function PageMessage({
  title,
  children,
  href,
  linkLabel,
  action,
}: {
  title: string;
  children: ReactNode;
  href?: string;
  linkLabel?: string;
  action?: ReactNode;
}) {
  return (
    <div className="py-18 sm:py-24 lg:py-32">
      <h1>{title}</h1>
      <p className="lead mt-4 text-plum-grey">{children}</p>
      <div className="mt-8">
        {action ?? (href && <ButtonLink href={href}>{linkLabel}</ButtonLink>)}
      </div>
    </div>
  );
}
