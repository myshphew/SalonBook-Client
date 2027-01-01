"use client";

import { LogOut } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { MobileMenu } from "./mobile-menu";
import { MobileNavLink, NavLink } from "./nav-links";
import { ProfileMenu } from "./profile-menu";
import { useSignOut } from "./use-sign-out";

/** Follows the session, so it changes as soon as someone signs in or out. */
export function NavbarMenu() {
  const { data: session, isPending } = useSession();
  const user = session?.user;
  const signOut = useSignOut();

  return (
    <>
      <nav aria-label="Main" className="hidden h-full items-center gap-8 md:flex">
        <NavLink href="/">Home</NavLink>
        <NavLink href="/services">Browse services</NavLink>
        {user ? (
          <>
            <NavLink href="/dashboard">Dashboard</NavLink>
            <ProfileMenu user={user} />
          </>
        ) : isPending ? (
          <Skeleton className="h-11 w-44" />
        ) : (
          <>
            <NavLink href="/sign-in">Sign in</NavLink>
            <ButtonLink href="/sign-up">Sign up</ButtonLink>
          </>
        )}
      </nav>

      <MobileMenu label="menu" until="48rem" className="md:hidden">
        <nav aria-label="Main" className="flex grow flex-col">
          {user && (
            <div className="flex items-center gap-4 border-b border-line pb-6">
              <Avatar name={user.name} image={user.image} className="size-12" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.name}</p>
                <p className="truncate text-sm text-plum-grey">{user.email}</p>
              </div>
            </div>
          )}
          <MobileNavLink href="/">Home</MobileNavLink>
          <MobileNavLink href="/services">Browse services</MobileNavLink>
          {user ? (
            <>
              <MobileNavLink href="/dashboard">Dashboard</MobileNavLink>
              <Button variant="secondary" className="mt-8 w-full" onClick={signOut}>
                <LogOut size={20} aria-hidden />
                Log out
              </Button>
            </>
          ) : (
            <>
              <MobileNavLink href="/sign-in">Sign in</MobileNavLink>
              <ButtonLink href="/sign-up" className="mt-8 w-full">
                Sign up
              </ButtonLink>
            </>
          )}
        </nav>
      </MobileMenu>
    </>
  );
}
