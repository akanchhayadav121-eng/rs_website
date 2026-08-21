'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PageContainer, PageHeader, Button, Badge, Skeleton } from '@rs-digital/ui';
import { api, type CmsPage } from '@/lib/api-client';

export default function CmsPagesAdmin() {
  const [pages, setPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.cms.pages().then(setPages).finally(() => setLoading(false));
  }, []);

  return (
    <PageContainer>
      <PageHeader title="CMS Pages" description="Manage dynamic website pages" actions={<Button asChild><Link href="/dashboard/admin/pages/new">New Page</Link></Button>} />
      {loading ? (
        <Skeleton className="h-48 w-full" />
      ) : (
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Title</th>
                <th className="px-4 py-3 text-left font-medium">Slug</th>
                <th className="px-4 py-3 text-left font-medium">Status</th>
                <th className="px-4 py-3 text-left font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pages.map((page) => (
                <tr key={page.id} className="border-b">
                  <td className="px-4 py-3">{page.title}</td>
                  <td className="px-4 py-3 text-muted-foreground">/{page.slug}</td>
                  <td className="px-4 py-3"><Badge variant={page.status === 'PUBLISHED' ? 'success' : 'secondary'}>{page.status}</Badge></td>
                  <td className="px-4 py-3">
                    <Button variant="outline" size="sm" asChild>
                      <Link href={`/dashboard/admin/pages/${page.slug}/edit`}>Edit</Link>
                    </Button>
                  </td>
                </tr>
              ))}
              {pages.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No pages yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </PageContainer>
  );
}
