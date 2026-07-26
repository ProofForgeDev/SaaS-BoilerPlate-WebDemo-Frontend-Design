import { redirect } from "next/navigation";
import { getCurrentUserWithSubscription } from "@/lib/auth/session";
import { DashboardSidebar } from "@/components/dashboard/sidebar";
import { DashboardTopbar } from "@/components/dashboard/topbar";
import { PageTransition } from "@/components/dashboard/page-transition";
import { HelpWidget } from "@/components/dashboard/help-widget";
import { DashboardEnhancements } from "@/components/dashboard/dashboard-enhancements";
import { DashboardBreadcrumb } from "@/components/dashboard/breadcrumb";
import { DemoBanner } from "@/components/dashboard/demo-banner";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await getCurrentUserWithSubscription();
  if (!user) redirect("/login?callbackUrl=/dashboard");

  const plan = user.subscription?.plan ?? "free";

  return (
    <div className="flex min-h-screen bg-background">
      <DashboardSidebar plan={plan} />
      <div className="flex min-h-screen flex-1 flex-col">
        <DemoBanner />
        <DashboardTopbar
          user={{
            name: user.name,
            email: user.email,
            plan,
          }}
        />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mb-4">
            <DashboardBreadcrumb />
          </div>
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
      <HelpWidget />
      <DashboardEnhancements />
    </div>
  );
}
