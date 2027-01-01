import { redirect } from "next/navigation";
import { Suspense, type ReactNode } from "react";
import { signInPath } from "@/lib/return-path";
import { getSession } from "@/lib/session";
import { AccountBlocked, NoAccess } from "./access-messages";

type Role = "customer" | "admin";

type PrivatePageProps = {
  /** The page's own address, to come back to after signing in. */
  path: string;
  /** Leave out for pages that every signed-in person can open. */
  role?: Role;
  fallback: ReactNode;
  children: ReactNode;
};

/**
 * Wrap every private page in this. A check in the layout alone isn't enough,
 * because Next.js doesn't rerun layouts when someone moves between pages.
 * The server checks again before it sends any data.
 */
export function PrivatePage({ fallback, ...props }: PrivatePageProps) {
  return (
    <Suspense fallback={fallback}>
      <Gate {...props} />
    </Suspense>
  );
}

async function Gate({ path, role, children }: Omit<PrivatePageProps, "fallback">) {
  const session = await getSession();
  if (!session) redirect(signInPath(path));
  if (session.user.isBlocked) return <AccountBlocked />;
  if (role && session.user.role !== role) return <NoAccess />;
  return children;
}
