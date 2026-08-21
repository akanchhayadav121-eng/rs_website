'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu, X, LogOut, LayoutDashboard, Settings, Users, FileText, Mail, MessageSquare,
  Flag, Image, BookOpen, ScrollText, Shield, ListTree, Moon, Sun, User, GraduationCap,
} from 'lucide-react';
import { Button, Skeleton } from '@rs-digital/ui';
import { useAuthStore } from '@/stores/auth-store';
import { useTheme } from '@/components/theme-provider';
import { NotificationBell } from '@/components/notification-bell';
import { api, type MenuItem } from '@/lib/api-client';

const ADMIN_NAV = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, permission: null },
  { label: 'Site Settings', href: '/dashboard/admin/settings', icon: Settings, permission: 'cms.settings' },
  { label: 'Pages', href: '/dashboard/admin/pages', icon: FileText, permission: 'cms.pages' },
  { label: 'Menus', href: '/dashboard/admin/menus', icon: ListTree, permission: 'cms.menus' },
  { label: 'Banners', href: '/dashboard/admin/banners', icon: Image, permission: 'cms.banners' },
  { label: 'Courses', href: '/dashboard/admin/courses', icon: BookOpen, permission: 'cms.courses' },
  { label: 'Users', href: '/dashboard/admin/users', icon: Users, permission: 'users.list' },
  { label: 'Students', href: '/dashboard/admin/students', icon: GraduationCap, permission: 'students.list' },
  { label: 'Roles', href: '/dashboard/admin/roles', icon: Shield, permission: 'roles.manage' },
  { label: 'Email Templates', href: '/dashboard/admin/email-templates', icon: Mail, permission: 'cms.email-templates' },
  { label: 'WhatsApp', href: '/dashboard/admin/whatsapp', icon: MessageSquare, permission: 'cms.whatsapp' },
  { label: 'Feature Flags', href: '/dashboard/admin/feature-flags', icon: Flag, permission: 'settings.feature-flags' },
  { label: 'Audit Logs', href: '/dashboard/admin/audit-logs', icon: ScrollText, permission: 'audit.view' },
];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, fetchUser, logout, can } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  useEffect(() => {
    if (!isLoading && !user) router.push('/login');
  }, [isLoading, user, router]);

  useEffect(() => {
    if (user) {
      api.cms.menu('sidebar').then((m) => setMenuItems(m.items)).catch(() => {});
    }
  }, [user]);

  if (isLoading || !user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Skeleton className="h-8 w-48" />
      </div>
    );
  }

  const navItems = [
    ...ADMIN_NAV.filter((item) => !item.permission || can(item.permission)),
    ...menuItems
      .filter((item) => !item.url.startsWith('/dashboard/admin'))
      .map((item) => ({ label: item.label, href: item.url, icon: LayoutDashboard, permission: null })),
  ];

  const handleLogout = async () => {
    await logout();
    router.push('/login');
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside className={`fixed inset-y-0 left-0 z-50 w-64 transform border-r bg-card transition-transform lg:static lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b px-4">
          <span className="font-semibold">Management Panel</span>
          <button className="lg:hidden" onClick={() => setSidebarOpen(false)}><X className="h-5 w-5" /></button>
        </div>
        <nav className="space-y-1 overflow-y-auto p-4" style={{ maxHeight: 'calc(100vh - 4rem)' }}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:bg-accent hover:text-foreground'}`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </aside>

      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b px-4 lg:px-6">
          <button className="lg:hidden" onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></button>
          <div className="ml-auto flex items-center gap-2">
            <NotificationBell />
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/settings/profile">
                <User className="mr-2 h-4 w-4" />
                <span className="hidden sm:inline">{user.firstName}</span>
              </Link>
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  );
}
