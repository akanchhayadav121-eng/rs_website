'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton, Badge } from '@rs-digital/ui';
import { api, type UserRow, type RoleRow } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';

export default function UsersAdminPage() {
  const { can } = useAuthStore();
  const [users, setUsers] = useState<UserRow[]>([]);
  const [roles, setRoles] = useState<RoleRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editUser, setEditUser] = useState<UserRow | null>(null);

  const load = async () => {
    const [userRes, roleList] = await Promise.all([
      api.users.list(),
      api.rbac.roles(),
    ]);
    setUsers(userRes.data);
    setRoles(roleList);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const roleIds = form.getAll('roleIds') as string[];
    await api.users.create({
      email: form.get('email'),
      password: form.get('password') || undefined,
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      phone: form.get('phone') || undefined,
      roleIds,
    });
    setShowForm(false);
    load();
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editUser) return;
    const form = new FormData(e.currentTarget);
    const roleIds = form.getAll('roleIds') as string[];
    await api.users.update(editUser.id, {
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      phone: form.get('phone') || undefined,
      status: form.get('status'),
      roleIds,
    });
    setEditUser(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this user?')) return;
    await api.users.delete(id);
    load();
  };

  if (loading) return <PageContainer><Skeleton className="h-48 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader
        title="Users"
        description="Manage system users and roles"
        actions={can('users.create') ? (
          <Button onClick={() => { setShowForm(!showForm); setEditUser(null); }}>
            {showForm ? 'Cancel' : 'Add User'}
          </Button>
        ) : undefined}
      />
      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div><Label>First Name</Label><Input name="firstName" required /></div>
              <div><Label>Last Name</Label><Input name="lastName" required /></div>
              <div><Label>Email</Label><Input name="email" type="email" required /></div>
              <div><Label>Password</Label><Input name="password" type="password" minLength={8} /></div>
              <div><Label>Phone</Label><Input name="phone" /></div>
              <div className="sm:col-span-2">
                <Label>Roles</Label>
                <div className="mt-2 flex flex-wrap gap-3">
                  {roles.map((r) => (
                    <label key={r.id} className="flex items-center gap-2 text-sm">
                      <input type="checkbox" name="roleIds" value={r.id} />
                      {r.name}
                    </label>
                  ))}
                </div>
              </div>
              <div className="sm:col-span-2"><Button type="submit">Create User</Button></div>
            </form>
          </CardContent>
        </Card>
      )}
      {editUser && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">Edit {editUser.firstName} {editUser.lastName}</h3>
            <form onSubmit={handleUpdate} className="grid gap-4 sm:grid-cols-2">
              <div><Label>First Name</Label><Input name="firstName" defaultValue={editUser.firstName} required /></div>
              <div><Label>Last Name</Label><Input name="lastName" defaultValue={editUser.lastName} required /></div>
              <div><Label>Phone</Label><Input name="phone" defaultValue={editUser.phone || ''} /></div>
              <div>
                <Label>Status</Label>
                <select name="status" defaultValue={editUser.status} className="flex h-10 w-full rounded-md border px-3 text-sm">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="SUSPENDED">Suspended</option>
                  <option value="PENDING">Pending</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <Label>Roles</Label>
                <div className="mt-2 flex flex-wrap gap-3">
                  {roles.map((r) => (
                    <label key={r.id} className="flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        name="roleIds"
                        value={r.id}
                        defaultChecked={editUser.roles.some((ur) => ur.id === r.id)}
                      />
                      {r.name}
                    </label>
                  ))}
                </div>
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" onClick={() => setEditUser(null)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">Email</th>
              <th className="px-4 py-3 text-left font-medium">Roles</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b">
                <td className="px-4 py-3">{user.firstName} {user.lastName}</td>
                <td className="px-4 py-3 text-muted-foreground">{user.email}</td>
                <td className="px-4 py-3">{user.roles?.map((r) => r.name).join(', ')}</td>
                <td className="px-4 py-3"><Badge variant={user.status === 'ACTIVE' ? 'success' : 'secondary'}>{user.status}</Badge></td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {can('users.update') && (
                      <Button variant="outline" size="sm" onClick={() => { setEditUser(user); setShowForm(false); }}>Edit</Button>
                    )}
                    {can('users.delete') && (
                      <Button variant="outline" size="sm" onClick={() => handleDelete(user.id)}>Delete</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageContainer>
  );
}
