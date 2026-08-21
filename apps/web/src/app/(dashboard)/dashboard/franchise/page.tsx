'use client';

import { Building2, CreditCard, TrendingUp, Users } from 'lucide-react';
import { RoleDashboard } from '@/components/dashboard/role-dashboard';
import { useAuthStore } from '@/stores/auth-store';

export default function FranchiseDashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <RoleDashboard
      title={`Franchise Panel — ${user?.firstName || 'Franchise Admin'}`}
      description="Branch operations, admissions, fees, and performance"
      stats={[
        { title: 'Students', value: '—', description: 'Active enrollments', icon: Users },
        { title: 'Revenue', value: '—', description: 'This month', icon: CreditCard },
        { title: 'Admissions', value: '—', description: 'Pending approvals', icon: TrendingUp },
        { title: 'Branches', value: '1', description: 'Your franchise', icon: Building2 },
      ]}
      sections={[
        { title: 'Franchise Management', items: ['View student list', 'Track fee collection', 'Approve online admissions'] },
        { title: 'Reports', items: ['Monthly revenue report', 'Student enrollment trends'] },
      ]}
    />
  );
}
