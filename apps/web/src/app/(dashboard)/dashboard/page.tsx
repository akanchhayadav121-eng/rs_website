'use client';

import { PageContainer, PageHeader, StatCard } from '@rs-digital/ui';
import { Users, BookOpen, CreditCard, Activity } from 'lucide-react';
import { useAuthStore } from '@/stores/auth-store';

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <PageContainer>
      <PageHeader
        title={`Welcome, ${user?.firstName || 'User'}`}
        description="Institute management overview"
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Students" value="—" description="Coming in Phase 2" icon={<Users className="h-5 w-5" />} />
        <StatCard title="Library" value="—" description="Coming in Phase 2" icon={<BookOpen className="h-5 w-5" />} />
        <StatCard title="Fee Collection" value="—" description="Coming in Phase 2" icon={<CreditCard className="h-5 w-5" />} />
        <StatCard title="Active Modules" value="Phase 1" description="Auth, RBAC, CMS" icon={<Activity className="h-5 w-5" />} />
      </div>
    </PageContainer>
  );
}
