'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton, Badge } from '@rs-digital/ui';
import { api, type RoleRow, type PermissionRow } from '@/lib/api-client';

export default function RolesAdminPage() {
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [permissions, setPermissions] = useState<Record<string, PermissionRow[]>>({});
  const [loading, setLoading] = useState(true);
  const [selectedRole, setSelectedRole] = useState<RoleRow | null>(null);
  const [selectedSlugs, setSelectedSlugs] = useState<Set<string>>(new Set());
  const [showCreate, setShowCreate] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const [r, p] = await Promise.all([api.rbac.roles(), api.rbac.permissions()]);
    setRoles(r);
    setPermissions(p);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openRole = (role: RoleRow) => {
    setSelectedRole(role);
    setSelectedSlugs(new Set(role.permissions.map((rp) => rp.permission.slug)));
  };

  const togglePermission = (slug: string) => {
    setSelectedSlugs((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  };

  const savePermissions = async () => {
    if (!selectedRole) return;
    setSaving(true);
    await api.rbac.updateRolePermissions(selectedRole.id, Array.from(selectedSlugs));
    await load();
    setSaving(false);
  };

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await api.rbac.createRole({
      name: form.get('name'),
      slug: form.get('slug'),
      description: form.get('description') || undefined,
    });
    setShowCreate(false);
    load();
  };

  if (loading) return <PageContainer><Skeleton className="h-64 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader
        title="Roles & Permissions"
        description="Manage roles and assign permissions"
        actions={<Button onClick={() => setShowCreate(!showCreate)}>{showCreate ? 'Cancel' : 'New Role'}</Button>}
      />
      {showCreate && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-3">
              <div><Label>Name</Label><Input name="name" required /></div>
              <div><Label>Slug (SCREAMING_SNAKE)</Label><Input name="slug" required pattern="[A-Z][A-Z0-9_]*" /></div>
              <div><Label>Description</Label><Input name="description" /></div>
              <div className="sm:col-span-3"><Button type="submit">Create Role</Button></div>
            </form>
          </CardContent>
        </Card>
      )}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Role</th>
                <th className="px-4 py-3 text-left font-medium">Users</th>
                <th className="px-4 py-3 text-left font-medium">Type</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr
                  key={role.id}
                  className={`cursor-pointer border-b hover:bg-accent ${selectedRole?.id === role.id ? 'bg-accent' : ''}`}
                  onClick={() => openRole(role)}
                >
                  <td className="px-4 py-3">
                    <p className="font-medium">{role.name}</p>
                    <p className="text-xs text-muted-foreground">{role.slug}</p>
                  </td>
                  <td className="px-4 py-3">{role._count.users}</td>
                  <td className="px-4 py-3">
                    <Badge variant={role.isSystem ? 'secondary' : 'outline'}>{role.isSystem ? 'System' : 'Custom'}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <Card>
          <CardContent className="p-6">
            {selectedRole ? (
              <>
                <h3 className="font-semibold">Permissions — {selectedRole.name}</h3>
                <div className="mt-4 max-h-96 space-y-4 overflow-y-auto">
                  {Object.entries(permissions).map(([module, perms]) => (
                    <div key={module}>
                      <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">{module}</p>
                      <div className="space-y-1">
                        {perms.map((p) => (
                          <label key={p.id} className="flex cursor-pointer items-center gap-2 text-sm">
                            <input
                              type="checkbox"
                              checked={selectedSlugs.has(p.slug)}
                              onChange={() => togglePermission(p.slug)}
                              disabled={selectedRole.isSystem && selectedRole.slug === 'SUPER_ADMIN'}
                            />
                            <span>{p.slug}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <Button className="mt-4" onClick={savePermissions} disabled={saving || selectedRole.slug === 'SUPER_ADMIN'}>
                  {saving ? 'Saving...' : 'Save Permissions'}
                </Button>
              </>
            ) : (
              <p className="text-muted-foreground">Select a role to manage permissions</p>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
}
