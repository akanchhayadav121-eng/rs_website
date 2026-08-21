'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton } from '@rs-digital/ui';
import { MENU_LOCATIONS } from '@rs-digital/shared';
import { api, type MenuItem } from '@/lib/api-client';

type MenuItemForm = {
  label: string;
  url: string;
  icon: string;
  order: number;
  permissionSlug: string;
  isExternal: boolean;
};

const EMPTY_ITEM: MenuItemForm = { label: '', url: '', icon: '', order: 0, permissionSlug: '', isExternal: false };

export default function MenusAdminPage() {
  const [location, setLocation] = useState<string>(MENU_LOCATIONS.HEADER);
  const [items, setItems] = useState<MenuItemForm[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const load = async (loc: string) => {
    setLoading(true);
    const menu = await api.cms.menu(loc);
    const flat = flattenMenu(menu.items);
    setItems(flat.length ? flat : [{ ...EMPTY_ITEM }]);
    setLoading(false);
  };

  useEffect(() => { load(location); }, [location]);

  const flattenMenu = (nodes: MenuItem[]): MenuItemForm[] =>
    nodes.map((n, i) => ({
      label: n.label,
      url: n.url,
      icon: n.icon || '',
      order: i,
      permissionSlug: '',
      isExternal: n.isExternal,
    }));

  const updateItem = (index: number, field: keyof MenuItemForm, value: string | number | boolean) => {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, [field]: value } : item)));
  };

  const addItem = () => setItems((prev) => [...prev, { ...EMPTY_ITEM, order: prev.length }]);
  const removeItem = (index: number) => setItems((prev) => prev.filter((_, i) => i !== index));

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    await api.cms.updateMenu(location, items.filter((i) => i.label && i.url));
    setMessage('Menu saved successfully');
    setSaving(false);
  };

  return (
    <PageContainer>
      <PageHeader title="Menu Management" description="Configure header, footer, and sidebar navigation" />
      <div className="mb-4 flex gap-2">
        {Object.values(MENU_LOCATIONS).map((loc) => (
          <Button key={loc} variant={location === loc ? 'default' : 'outline'} size="sm" onClick={() => setLocation(loc)}>
            {loc.charAt(0).toUpperCase() + loc.slice(1)}
          </Button>
        ))}
      </div>
      {message && <p className="text-sm text-green-600">{message}</p>}
      {loading ? <Skeleton className="h-48 w-full" /> : (
        <Card>
          <CardContent className="space-y-4 p-6">
            {items.map((item, index) => (
              <div key={index} className="grid gap-3 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-4">
                <div><Label>Label</Label><Input value={item.label} onChange={(e) => updateItem(index, 'label', e.target.value)} /></div>
                <div><Label>URL</Label><Input value={item.url} onChange={(e) => updateItem(index, 'url', e.target.value)} /></div>
                <div><Label>Icon</Label><Input value={item.icon} onChange={(e) => updateItem(index, 'icon', e.target.value)} placeholder="optional" /></div>
                <div><Label>Permission</Label><Input value={item.permissionSlug} onChange={(e) => updateItem(index, 'permissionSlug', e.target.value)} placeholder="optional" /></div>
                <div className="flex items-end gap-2 sm:col-span-2">
                  <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={item.isExternal} onChange={(e) => updateItem(index, 'isExternal', e.target.checked)} />
                    External link
                  </label>
                  <Button type="button" variant="outline" size="sm" onClick={() => removeItem(index)}>Remove</Button>
                </div>
              </div>
            ))}
            <div className="flex gap-2">
              <Button type="button" variant="outline" onClick={addItem}>Add Item</Button>
              <Button onClick={handleSave} disabled={saving}>{saving ? 'Saving...' : 'Save Menu'}</Button>
            </div>
          </CardContent>
        </Card>
      )}
    </PageContainer>
  );
}
