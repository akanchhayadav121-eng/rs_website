'use client';

import { Award, BookOpen, CreditCard, FileText } from 'lucide-react';
import { RoleDashboard } from '@/components/dashboard/role-dashboard';
import { useAuthStore } from '@/stores/auth-store';

export default function StudentDashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <RoleDashboard
      title={`Student Panel — ${user?.firstName || 'Student'}`}
      description="Courses, fees, attendance, results, and certificates"
      stats={[
        { title: 'My Course', value: '—', description: 'Enrolled course', icon: BookOpen },
        { title: 'Fee Status', value: '—', description: 'Outstanding balance', icon: CreditCard },
        { title: 'Attendance', value: '—', description: 'This month', icon: FileText },
        { title: 'Certificates', value: '—', description: 'Earned', icon: Award },
      ]}
      sections={[
        { title: 'Student Services', items: ['Download admit card', 'View exam results', 'Request certificate'] },
        { title: 'Notices', items: ['Institute notices will appear here'] },
      ]}
    />
  );
}
