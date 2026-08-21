'use client';

import { BookOpen, Calendar, ClipboardList, Users } from 'lucide-react';
import { RoleDashboard } from '@/components/dashboard/role-dashboard';
import { useAuthStore } from '@/stores/auth-store';

export default function TeacherDashboardPage() {
  const user = useAuthStore((s) => s.user);

  return (
    <RoleDashboard
      title={`Teacher Panel — ${user?.firstName || 'Faculty'}`}
      description="Classes, attendance, exams, and student progress"
      stats={[
        { title: 'My Batches', value: '—', description: 'Assigned batches', icon: Users },
        { title: 'Today\'s Classes', value: '—', description: 'Schedule', icon: Calendar },
        { title: 'Attendance', value: '—', description: 'Pending marks', icon: ClipboardList },
        { title: 'Subjects', value: '—', description: 'Assigned subjects', icon: BookOpen },
      ]}
      sections={[
        { title: 'Quick Actions', items: ['Mark attendance', 'Upload study material', 'View exam schedule'] },
        { title: 'Upcoming', items: ['Batch assignments coming soon', 'Exam module integration pending'] },
      ]}
    />
  );
}
