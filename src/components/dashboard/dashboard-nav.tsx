"use client";

import {
  CalendarDays,
  CreditCard,
  House,
  LayoutDashboard,
  LogOut,
  Search,
  Tag,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSignOut } from "@/components/site/use-sign-out";
import { Avatar } from "@/components/ui/avatar";
import { useSession } from "@/lib/auth-client";
import { cx } from "@/lib/cx";

type NavItem = { href: string; label: string; icon: LucideIcon };

// The server checks the role again on every page and every request.
const items: Record<"customer" | "admin", NavItem[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/appointments", label: "My appointments", icon: CalendarDays },
    { href: "/dashboard/customer/profile", label: "My profile", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/services", label: "Manage services", icon: Tag },
    { href: "/dashboard/admin/appointments", label: "Manage appointments", icon: CalendarDays },
    { href: "/dashboard/admin/users", label: "Manage users", icon: Users },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: CreditCard },
    { href: "/dashboard/admin/profile", label: "My profile", icon: UserRound },
  ],
};

const itemClass = "flex min-h-12 items-center gap-3 border-l-2 px-5 font-medium transition-colors duration-150";

/** The links for the signed-in person's role. Used in the sidebar and in the phone menu. */
export function DashboardNav({ tone }: { tone: "dark" | "light" }) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const signOut = useSignOut();
  const user = session?.user;
  if (!user) return null;

  const dark = tone === "dark";
  const idle = dark ? "border-transparent hover:bg-aubergine-light" : "border-transparent hover:bg-mist";
  const current = dark ? "border-white bg-aubergine-light" : "border-aubergine bg-mist";

  return (
    <>
      <nav aria-label="Dashboard">
        <ul className="grid gap-1">
          {items[user.role === "admin" ? "admin" : "customer"].map(({ href, label, icon: Icon }, index) => {
            const isCurrent = index === 0 ? pathname === href : pathname.startsWith(href);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={isCurrent ? "page" : undefined}
                  className={cx(itemClass, isCurrent ? current : idle)}
                >
                  <Icon size={20} aria-hidden />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className={cx("mt-auto grid gap-1 border-t pt-4", dark ? "border-aubergine-light" : "border-line")}>
        <div className="flex items-center gap-3 px-5 py-3">
          <Avatar name={user.name} image={user.image} />
          <div className="min-w-0">
            <p className="truncate font-medium">{user.name}</p>
            <p className="truncate text-sm">{user.role === "admin" ? "Admin" : "Customer"}</p>
          </div>
        </div>
        <Link href="/" className={cx(itemClass, idle)}>
          <House size={20} aria-hidden />
          Home
        </Link>
        <Link href="/services" className={cx(itemClass, idle)}>
          <Search size={20} aria-hidden />
          Browse services
        </Link>
        <button type="button" onClick={signOut} className={cx(itemClass, idle, "w-full text-left")}>
          <LogOut size={20} aria-hidden />
          Log out
        </button>
      </div>
    </>
  );
}
