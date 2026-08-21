'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton } from '@rs-digital/ui';
import { api } from '@/lib/api-client';

export default function SiteSettingsPage() {
  const [settings, setSettings] = useState<Record<string, Record<string, unknown>>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    api.cms.settings().then(setSettings).finally(() => setLoading(false));
  }, []);

  const branding = settings.branding || {};
  const contact = settings.contact || {};
  const seo = settings.seo || {};

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    const form = new FormData(e.currentTarget);
    const data: Record<string, string> = {};
    form.forEach((value, key) => { data[key] = value as string; });
    try {
      await api.cms.updateSettings(data);
      setMessage('Settings saved successfully');
    } catch {
      setMessage('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <PageContainer><Skeleton className="h-64 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="Site Settings" description="Configure branding, contact, and SEO" />
      {message && <p className="rounded-md bg-green-50 p-3 text-sm text-green-800">{message}</p>}
      <form onSubmit={handleSave} className="space-y-6">
        <Card>
          <CardContent className="space-y-4 p-6">
            <h3 className="font-semibold">Branding</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Site Name</Label><Input name="branding.siteName" defaultValue={(branding['branding.siteName'] as string) || ''} /></div>
              <div><Label>Tagline</Label><Input name="branding.tagline" defaultValue={(branding['branding.tagline'] as string) || ''} /></div>
              <div><Label>Primary Color (HSL)</Label><Input name="branding.primaryColor" defaultValue={(branding['branding.primaryColor'] as string) || ''} /></div>
              <div><Label>Accent Color (HSL)</Label><Input name="branding.accentColor" defaultValue={(branding['branding.accentColor'] as string) || ''} /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6">
            <h3 className="font-semibold">Contact</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><Label>Email</Label><Input name="contact.email" defaultValue={(contact['contact.email'] as string) || ''} /></div>
              <div><Label>Phone</Label><Input name="contact.phone" defaultValue={(contact['contact.phone'] as string) || ''} /></div>
              <div className="sm:col-span-2"><Label>Address</Label><Input name="contact.address" defaultValue={(contact['contact.address'] as string) || ''} /></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="space-y-4 p-6">
            <h3 className="font-semibold">SEO</h3>
            <div className="grid gap-4">
              <div><Label>Meta Title</Label><Input name="seo.metaTitle" defaultValue={(seo['seo.metaTitle'] as string) || ''} /></div>
              <div><Label>Meta Description</Label><Input name="seo.metaDescription" defaultValue={(seo['seo.metaDescription'] as string) || ''} /></div>
            </div>
          </CardContent>
        </Card>
        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Settings'}</Button>
      </form>
    </PageContainer>
  );
}
