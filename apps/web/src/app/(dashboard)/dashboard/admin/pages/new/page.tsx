'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent } from '@rs-digital/ui';
import { api, ApiError } from '@/lib/api-client';

export default function NewCmsPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    const form = new FormData(e.currentTarget);
    const bodyHtml = form.get('body') as string;
    try {
      await api.cms.createPage({
        title: form.get('title'),
        slug: form.get('slug'),
        status: form.get('status'),
        metaTitle: form.get('metaTitle') || undefined,
        metaDescription: form.get('metaDescription') || undefined,
        content: { type: 'html', html: bodyHtml },
      });
      router.push('/dashboard/admin/pages');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to create page');
      setSaving(false);
    }
  };

  return (
    <PageContainer>
      <PageHeader title="New Page" description="Create a dynamic CMS page" />
      <Card>
        <CardContent className="p-6">
          {error && <p className="mb-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Title</Label><Input name="title" required /></div>
              <div><Label>Slug</Label><Input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="about-us" /></div>
            </div>
            <div>
              <Label>Status</Label>
              <select name="status" defaultValue="DRAFT" className="flex h-10 w-full rounded-md border px-3 text-sm">
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
            <div><Label>Meta Title</Label><Input name="metaTitle" /></div>
            <div><Label>Meta Description</Label><Input name="metaDescription" /></div>
            <div>
              <Label>Content (HTML)</Label>
              <textarea name="body" rows={10} className="flex w-full rounded-md border px-3 py-2 text-sm" placeholder="<p>Page content...</p>" />
            </div>
            <div className="flex gap-2">
              <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Create Page'}</Button>
              <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
