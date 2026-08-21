'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton } from '@rs-digital/ui';
import { api, type WhatsAppConfig } from '@/lib/api-client';

export default function WhatsAppConfigPage() {
  const [config, setConfig] = useState<WhatsAppConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.cms.whatsapp().then(setConfig).finally(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSaving(true);
    const form = new FormData(e.currentTarget);
    await api.cms.updateWhatsapp({
      provider: form.get('provider'),
      apiUrl: form.get('apiUrl') || undefined,
      apiKey: form.get('apiKey') || undefined,
      phoneNumberId: form.get('phoneNumberId') || undefined,
      isEnabled: form.get('isEnabled') === 'on',
    });
    setSaving(false);
  };

  if (loading) return <PageContainer><Skeleton className="h-64 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader title="WhatsApp Configuration" description="Configure WhatsApp messaging provider" />
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleSave} className="space-y-4">
            <div className="flex items-center gap-2">
              <input type="checkbox" name="isEnabled" id="isEnabled" defaultChecked={config?.isEnabled} />
              <Label htmlFor="isEnabled">Enable WhatsApp messaging</Label>
            </div>
            <div>
              <Label>Provider</Label>
              <select name="provider" defaultValue={config?.provider || 'generic'} className="flex h-10 w-full rounded-md border px-3 text-sm">
                <option value="generic">Generic API</option>
                <option value="meta">Meta (WhatsApp Business)</option>
                <option value="twilio">Twilio</option>
              </select>
            </div>
            <div><Label>API URL</Label><Input name="apiUrl" defaultValue={config?.apiUrl || ''} /></div>
            <div><Label>API Key</Label><Input name="apiKey" type="password" defaultValue={config?.apiKey || ''} /></div>
            <div><Label>Phone Number ID</Label><Input name="phoneNumberId" defaultValue={config?.phoneNumberId || ''} /></div>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save Configuration'}</Button>
          </form>
        </CardContent>
      </Card>
    </PageContainer>
  );
}
