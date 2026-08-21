'use client';

import { BarChart3, GraduationCap, Users, Wallet } from 'lucide-react';
import { RoleDashboard } from '@/components/dashboard/role-dashboard';
import { useAuthStore } from '@/stores/auth-store';

export default function PrincipalDashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <RoleDashboard
      title={`Management Panel — ${user?.firstName || 'Manager'}`}
      description="Institute overview, staff, academics, and financial summary"
      stats={[
        { title: 'Students', value: '—', description: 'Total enrolled', icon: GraduationCap },
        { title: 'Staff', value: '—', description: 'Teachers & staff', icon: Users },
        { title: 'Fee Collection', value: '—', description: 'This month', icon: Wallet },
        { title: 'Performance', value: '—', description: 'Exam pass rate', icon: BarChart3 },
      ]}
      sections={[
        { title: 'Management Tools', items: ['Student overview', 'Staff management', 'Academic reports', 'Fee analytics'] },
        { title: 'Approvals', items: ['Online admission requests', 'Certificate requests'] },
      ]}
    />
  );
}
