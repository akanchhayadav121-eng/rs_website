'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Textarea, Card, CardContent, Skeleton, Badge } from '@rs-digital/ui';
import { api, type EmailTemplate } from '@/lib/api-client';

export default function EmailTemplatesPage() {
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<EmailTemplate | null>(null);
  const [saving, setSaving] = useState(false);

  const load = () => api.cms.emailTemplates().then(setTemplates).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    const form = new FormData(e.currentTarget);
    await api.cms.updateEmailTemplate(editing.slug, {
      subject: form.get('subject'),
      bodyHtml: form.get('bodyHtml'),
      isActive: form.get('isActive') === 'on',
    });
    setEditing(null);
    setSaving(false);
    load();
  };

  if (loading) return <PageContainer><Skeleton className="h-48 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Email Templates" description="Configure transactional email content" />
      {editing && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">Edit: {editing.name}</h3>
            <form onSubmit={handleSave} className="space-y-4">
              <div><Label>Subject</Label><Input name="subject" defaultValue={editing.subject} required /></div>
              <div>
                <Label>Body HTML</Label>
                <Textarea name="bodyHtml" rows={12} defaultValue={editing.bodyHtml} required />
                <p className="mt-1 text-xs text-muted-foreground">Use {'{{variable}}'} placeholders</p>
              </div>
              <div className="flex items-center gap-2">
                <input type="checkbox" name="isActive" id="isActive" defaultChecked={editing.isActive} />
                <Label htmlFor="isActive">Active</Label>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Template'}</Button>
                <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <div className="space-y-4">
        {templates.map((t) => (
          <div key={t.id} className="rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">{t.name}</h3>
                <p className="text-sm text-muted-foreground">Subject: {t.subject}</p>
                <p className="text-xs text-muted-foreground">Slug: {t.slug}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={t.isActive ? 'success' : 'secondary'}>{t.isActive ? 'Active' : 'Inactive'}</Badge>
                <Button variant="outline" size="sm" onClick={() => setEditing(t)}>Edit</Button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </PageContainer>
  );
}
