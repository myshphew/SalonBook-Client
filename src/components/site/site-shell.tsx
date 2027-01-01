import type { ReactNode } from "react";
import { Footer } from "./footer";
import { Navbar } from "./navbar";

/** The navbar and footer around every page outside the dashboard. */
export function SiteShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <Navbar />
      <main id="content" tabIndex={-1} className="grow outline-none">
        {children}
      </main>
      <Footer />
    </div>
  );
}
