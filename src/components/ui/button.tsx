import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cx } from "@/lib/cx";

type Variant = "primary" | "secondary" | "quiet" | "destructive" | "inverse";
type Size = "default" | "table";

const variants: Record<Variant, string> = {
  primary: "bg-aubergine text-white hover:bg-aubergine-light",
  secondary: "border border-aubergine bg-white text-aubergine hover:bg-mist",
  quiet: "text-aubergine underline underline-offset-4 hover:decoration-2",
  // Only for the confirming button inside a dialog.
  destructive: "bg-error text-white hover:bg-cancelled",
  // The main button when it sits on a photo or on aubergine.
  inverse: "bg-white text-aubergine hover:bg-mist",
};

function buttonClass(variant: Variant, size: Size, className?: string) {
  return cx(
    "inline-flex items-center justify-center gap-2 font-semibold whitespace-nowrap transition-colors duration-150",
    "disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed",
    size === "default" ? "h-12" : "h-11 text-sm lg:h-10",
    variant === "quiet" ? "px-0" : size === "default" ? "px-6" : "px-4",
    variants[variant],
    className,
  );
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: Variant;
  size?: Size;
  /** While busy, the button keeps its width and shows this label instead. */
  busy?: boolean;
  busyLabel?: string;
};

export function Button({
  variant = "primary",
  size = "default",
  busy = false,
  busyLabel,
  className,
  children,
  disabled,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={buttonClass(variant, size, className)}
      {...props}
    >
      {busyLabel ? (
        // Both labels share one grid cell, so the wider one sets the width.
        <span className={cx("grid", variant === "quiet" ? "justify-items-start" : "justify-items-center")}>
          <span
            className={cx("col-start-1 row-start-1 inline-flex items-center gap-2", busy && "invisible")}
          >
            {children}
          </span>
          <span className={cx("col-start-1 row-start-1", !busy && "invisible")} aria-hidden={!busy}>
            {busyLabel}
          </span>
        </span>
      ) : (
        children
      )}
    </button>
  );
}

type ButtonLinkProps = ComponentProps<typeof Link> & {
  variant?: Variant;
  size?: Size;
  children: ReactNode;
};

export function ButtonLink({
  variant = "primary",
  size = "default",
  className,
  ...props
}: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, className)} {...props} />;
}
