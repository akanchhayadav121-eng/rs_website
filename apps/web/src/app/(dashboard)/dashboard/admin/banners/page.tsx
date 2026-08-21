'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton } from '@rs-digital/ui';
import { api, type Banner } from '@/lib/api-client';

export default function BannersAdminPage() {
  const [banners, setBanners] = useState<Banner[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = () => api.cms.banners().then(setBanners).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await api.cms.createBanner({
      title: form.get('title'),
      subtitle: form.get('subtitle') || undefined,
      imageUrl: form.get('imageUrl'),
      linkUrl: form.get('linkUrl') || undefined,
      order: Number(form.get('order') || 0),
    });
    setShowForm(false);
    load();
  };

  if (loading) return <PageContainer><Skeleton className="h-48 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Banners" description="Manage homepage banners" actions={<Button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Add Banner'}</Button>} />
      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div><Label>Title</Label><Input name="title" required /></div>
              <div><Label>Subtitle</Label><Input name="subtitle" /></div>
              <div className="sm:col-span-2"><Label>Image URL</Label><Input name="imageUrl" type="url" required /></div>
              <div><Label>Link URL</Label><Input name="linkUrl" /></div>
              <div><Label>Order</Label><Input name="order" type="number" defaultValue="0" /></div>
              <div className="sm:col-span-2"><Button type="submit">Create Banner</Button></div>
            </form>
          </CardContent>
        </Card>
      )}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {banners.map((b) => (
          <div key={b.id} className="overflow-hidden rounded-lg border">
            <img src={b.imageUrl} alt={b.title} className="h-32 w-full object-cover" loading="lazy" />
            <div className="p-4">
              <h3 className="font-medium">{b.title}</h3>
              {b.subtitle && <p className="text-sm text-muted-foreground">{b.subtitle}</p>}
            </div>
          </div>
        ))}
        {banners.length === 0 && <p className="text-muted-foreground">No banners configured</p>}
      </div>
    </PageContainer>
  );
}
