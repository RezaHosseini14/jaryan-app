import type { ReactNode } from 'react';

import { DashboardSidebar, DashboardTopBar } from '@/components/layout/dashboard-sidebar';

export const dynamic = 'force-dynamic';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="dashboard-shell p-3 md:p-5">
      <DashboardSidebar />
      <div className="flex min-h-[calc(100vh-1.5rem)] flex-col gap-3 md:min-h-[calc(100vh-2.5rem)] md:ps-[18rem] md:gap-4">
        <DashboardTopBar />
        <main className="glass-panel flex-1 rounded-3xl p-4 md:p-7 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
