import { RequireAuth } from "@/components/RequireAuth";
import { DashboardSidebar } from "./DashboardSidebar";
import { DashboardTopBar } from "./DashboardTopBar";

/**
 * Shell app desktop : sidebar + top bar figés, seul le contenu principal défile.
 */
export function DashboardShell({ children }: { children: React.ReactNode }) {
  return (
    <RequireAuth requireVerified>
      <div className="flex h-dvh max-h-dvh overflow-hidden bg-surface">
        <DashboardSidebar />
        <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface">
          <DashboardTopBar />
          <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto overscroll-contain p-4 pb-[calc(5.5rem+env(safe-area-inset-bottom))] sm:p-6 lg:p-8 lg:pb-8">
            {children}
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}
