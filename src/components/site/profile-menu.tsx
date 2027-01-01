"use client";

import { LayoutDashboard, LogOut } from "lucide-react";
import Link from "next/link";
import { useId, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/ui/avatar";
import { useSignOut } from "./use-sign-out";

type Person = { name: string; email: string; image?: string | null };

const itemClass = "flex min-h-12 w-full items-center gap-3 px-5 text-left hover:bg-mist";

export function ProfileMenu({ user }: { user: Person }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const signOut = useSignOut();

  // Close on a click or focus outside, on Escape, and when the page is hidden.
  useLayoutEffect(() => {
    if (!open) return;
    const close = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("focusin", close);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("focusin", close);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        ref={button}
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls={menuId}
        className="block"
      >
        <Avatar name={user.name} image={user.image} className="size-11" />
        <span className="sr-only">Open profile menu for {user.name}</span>
      </button>
      <div
        id={menuId}
        hidden={!open}
        className="absolute top-full right-0 mt-3 w-64 border border-line bg-white py-2 shadow-float"
      >
        <div className="border-b border-line px-5 pt-2 pb-4">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-sm text-plum-grey">{user.email}</p>
        </div>
        <Link href="/dashboard" onClick={() => setOpen(false)} className={`${itemClass} mt-2`}>
          <LayoutDashboard size={20} aria-hidden />
          Dashboard
        </Link>
        <button type="button" onClick={signOut} className={itemClass}>
          <LogOut size={20} aria-hidden />
          Log out
        </button>
      </div>
    </div>
  );
}
