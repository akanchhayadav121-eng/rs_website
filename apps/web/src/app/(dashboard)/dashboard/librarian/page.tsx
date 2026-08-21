'use client';

import { BookMarked, BookOpen, RotateCcw, Users } from 'lucide-react';
import { RoleDashboard } from '@/components/dashboard/role-dashboard';
import { useAuthStore } from '@/stores/auth-store';

export default function LibrarianDashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <RoleDashboard
      title={`Library Panel — ${user?.firstName || 'Librarian'}`}
      description="Books, issue/return, fines, and seat management"
      stats={[
        { title: 'Total Books', value: '—', description: 'In catalog', icon: BookOpen },
        { title: 'Issued Today', value: '—', description: 'Active issues', icon: BookMarked },
        { title: 'Overdue', value: '—', description: 'Pending returns', icon: RotateCcw },
        { title: 'Seat Occupancy', value: '—', description: 'Library seats', icon: Users },
      ]}
      sections={[
        { title: 'Library Operations', items: ['Issue book', 'Return book', 'Collect fine', 'Manage catalog'] },
        { title: 'Reports', items: ['Daily issue report', 'Overdue list', 'Fine collection summary'] },
      ]}
    />
  );
}
