"use client";

import { X } from "lucide-react";
import { useEffect, useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { cx } from "@/lib/cx";
import { Button } from "./button";

type DialogProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children?: ReactNode;
  /** Buttons at the bottom. */
  actions?: ReactNode;
  /** Keeps the dialog open while an action is running. */
  locked?: boolean;
  wide?: boolean;
};

/**
 * Uses the browser's own <dialog>, which keeps focus inside, closes with Escape
 * and returns focus to the button that opened it.
 */
export function Dialog({ open, onClose, title, children, actions, locked, wide }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  // Next.js keeps visited pages in memory. Close the dialog when its page is hidden.
  useLayoutEffect(() => {
    const dialog = ref.current;
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        if (locked) event.preventDefault();
      }}
      onClose={onClose}
      onClick={(event) => {
        // A click on the backdrop lands on the dialog element itself.
        if (event.target === event.currentTarget && !locked) event.currentTarget.close();
      }}
      className={cx(
        "m-auto max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] overflow-y-auto bg-white text-ink shadow-float backdrop:bg-aubergine/60",
        wide ? "max-w-2xl" : "max-w-lg",
      )}
    >
      {open && (
        <div className="p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-[1.25rem]/[1.625rem] lg:text-[1.375rem]/[1.75rem]">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              disabled={locked}
              className="-mt-2 -mr-2 grid size-11 shrink-0 place-items-center hover:bg-mist"
            >
              <X size={20} aria-hidden />
              <span className="sr-only">Close</span>
            </button>
          </div>
          {children && <div className="mt-4">{children}</div>}
          {actions && (
            <div className="mt-8 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              {actions}
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}

type ConfirmDialogProps = {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  /** Asks the question, such as "Cancel this request?" */
  title: string;
  children: ReactNode;
  confirmLabel: string;
  busyLabel: string;
  keepLabel: string;
  busy?: boolean;
  destructive?: boolean;
};

/** Needed before cancelling, deleting, blocking or deactivating. */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  children,
  confirmLabel,
  busyLabel,
  keepLabel,
  busy = false,
  destructive = true,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      locked={busy}
      actions={
        <>
          <Button variant="secondary" onClick={onClose} disabled={busy}>
            {keepLabel}
          </Button>
          <Button
            variant={destructive ? "destructive" : "primary"}
            onClick={onConfirm}
            busy={busy}
            busyLabel={busyLabel}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="text-plum-grey">{children}</div>
    </Dialog>
  );
}
