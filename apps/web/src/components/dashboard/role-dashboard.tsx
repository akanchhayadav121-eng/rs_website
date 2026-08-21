'use client';

import { PageContainer, PageHeader, StatCard } from '@rs-digital/ui';
import type { LucideIcon } from 'lucide-react';

export interface RoleStat {
  title: string;
  value: string;
  description?: string;
  icon: LucideIcon;
}

interface RoleDashboardProps {
  title: string;
  description: string;
  stats: RoleStat[];
  sections?: Array<{ title: string; items: string[] }>;
}

export function RoleDashboard({ title, description, stats, sections }: RoleDashboardProps) {
  return (
    <PageContainer>
      <PageHeader title={title} description={description} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <StatCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              description={stat.description}
              icon={<Icon className="h-5 w-5" />}
            />
          );
        })}
      </div>
      {sections && sections.length > 0 && (
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          {sections.map((section) => (
            <div key={section.title} className="rounded-lg border p-6">
              <h3 className="font-semibold">{section.title}</h3>
              <ul className="mt-3 space-y-2 text-sm text-muted-foreground">
                {section.items.map((item) => (
                  <li key={item}>• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
