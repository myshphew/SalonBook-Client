"use client";

import { ButtonLink } from "@/components/ui/button";
import { MobileMenu } from "./mobile-menu";
import { MobileNavLink, NavLink } from "./nav-links";

export function NavbarMenu() {
  return (
    <>
      <nav aria-label="Main" className="hidden h-full items-center gap-8 md:flex">
        <NavLink href="/">Home</NavLink>
        <NavLink href="/services">Browse services</NavLink>
        <NavLink href="/sign-in">Sign in</NavLink>
        <ButtonLink href="/sign-up">
          Sign up
        </ButtonLink>
      </nav>

      <MobileMenu label="menu" until="48rem" className="md:hidden">
        <nav aria-label="Main" className="flex grow flex-col">
          <MobileNavLink href="/">Home</MobileNavLink>
          <MobileNavLink href="/services">Browse services</MobileNavLink>
          <MobileNavLink href="/sign-in">Sign in</MobileNavLink>
          <ButtonLink href="/sign-up" className="mt-8 w-full">
            Sign up
          </ButtonLink>
        </nav>
      </MobileMenu>
    </>
  );
}
