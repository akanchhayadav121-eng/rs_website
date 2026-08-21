'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton } from '@rs-digital/ui';
import { api, ApiError, type CmsPage } from '@/lib/api-client';

export default function EditCmsPage() {
  const router = useRouter();
  const params = useParams();
  const slug = params.slug as string;
  const [page, setPage] = useState<CmsPage | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.cms.getPage(slug).then(setPage).catch(() => setError('Page not found'));
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const form = new FormData(e.currentTarget);
    const bodyHtml = form.get('body') as string;
    try {
      await api.cms.updatePage(slug, {
        title: form.get('title'),
        status: form.get('status'),
        metaTitle: form.get('metaTitle') || undefined,
        metaDescription: form.get('metaDescription') || undefined,
        content: { type: 'html', html: bodyHtml },
      });
      router.push('/dashboard/admin/pages');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to update page');
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this page?')) return;
    await api.cms.deletePage(slug);
    router.push('/dashboard/admin/pages');
  };

  if (!page && !error) return <PageContainer><Skeleton className="h-64 w-full" /></PageContainer>;
  if (error && !page) return <PageContainer><p className="text-destructive">{error}</p></PageContainer>;

  const bodyHtml = (page?.content as { html?: string })?.html || '';

  return (
    <PageContainer>
      <PageHeader title="Edit Page" description={`/${slug}`} />
      <Card>
        <CardContent className="p-6">
          {error && <p className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div><Label>Title</Label><Input name="title" defaultValue={page?.title} required /></div>
            <div>
              <Label>Status</Label>
              <select name="status" defaultValue={page?.status} className="flex h-10 w-full rounded-md border px-3 text-sm">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div><Label>Meta Title</Label><Input name="metaTitle" defaultValue={page?.metaTitle || ''} /></div>
            <div><Label>Meta Description</Label><Input name="metaDescription" defaultValue={page?.metaDescription || ''} /></div>
            <div>
              <Label>Content (HTML)</Label>
              <textarea name="body" rows={10} defaultValue={bodyHtml} className="flex w-full rounded-md border px-3 py-2 text-sm" />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
              <Button type="button" variant="destructive" onClick={handleDelete}>Delete</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
