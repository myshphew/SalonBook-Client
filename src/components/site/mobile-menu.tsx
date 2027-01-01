"use client";

import { Menu, X } from "lucide-react";
import { useLayoutEffect, useRef, type ReactNode } from "react";

/**
 * A full-height menu for small screens. It's a <dialog>, so the keyboard stays
 * inside while it's open and Escape closes it.
 */
export function MobileMenu({
  label,
  until,
  className,
  children,
}: {
  label: string;
  /** The screen width where the normal links take over, such as "48rem". */
  until: string;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const close = () => ref.current?.close();

  useLayoutEffect(() => {
    const dialog = ref.current;
    // Close it when the screen becomes wide enough for the normal links.
    const wide = window.matchMedia(`(width >= ${until})`);
    const onChange = () => wide.matches && dialog?.close();
    wide.addEventListener("change", onChange);
    return () => {
      wide.removeEventListener("change", onChange);
      dialog?.close();
    };
  }, [until]);

  return (
    <div className={className}>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        aria-haspopup="dialog"
        className="-mr-2.5 grid size-11 place-items-center"
      >
        <Menu size={24} aria-hidden />
        <span className="sr-only">Open {label}</span>
      </button>
      <dialog
        ref={ref}
        aria-label={label}
        onClick={(event) => {
          // Following any link closes the menu, even a link to the current page.
          if ((event.target as Element).closest("a")) close();
        }}
        className="m-0 h-dvh max-h-none w-full max-w-none bg-white text-ink"
      >
        <div className="page flex min-h-full flex-col pb-8">
          <div className="flex h-16 items-center justify-end">
            <button type="button" onClick={close} className="-mr-2.5 grid size-11 place-items-center">
              <X size={24} aria-hidden />
              <span className="sr-only">Close {label}</span>
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}
