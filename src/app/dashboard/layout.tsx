import { SiteShell } from "@/components/site/site-shell";

// Temporary. The sidebar comes with the admin feature.
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <SiteShell>
      <div className="page">{children}</div>
    </SiteShell>
  );
}
