import { Suspense, type ReactNode } from "react";
import { DashboardLayout } from "@/components/layout";
import { Skeleton } from "@/components/ui";

function DashboardShellFallback() {
  return (
    <div className="min-h-screen bg-background flex">
      <div className="hidden lg:block w-64 border-r border-border bg-surface p-5 space-y-6">
        <Skeleton className="h-9 w-36" />
        <div className="space-y-2.5">
          {Array.from({ length: 7 }).map((_, i) => (
            <Skeleton key={i} className="h-9 w-full" />
          ))}
        </div>
      </div>
      <div className="flex-1 p-6 space-y-6">
        <Skeleton className="h-14 w-full rounded-xl" />
        <Skeleton className="h-80 rounded-2xl" />
      </div>
    </div>
  );
}

export default function ProtectedDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardShellFallback />}>
      <DashboardLayout>{children}</DashboardLayout>
    </Suspense>
  );
}
