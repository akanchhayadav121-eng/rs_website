'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton, Badge } from '@rs-digital/ui';
import { api, type Course } from '@/lib/api-client';

export default function CoursesAdminPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = () => api.cms.courses().then(setCourses).finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await api.cms.createCourse({
      name: form.get('name'),
      slug: form.get('slug'),
      description: form.get('description') || undefined,
      duration: form.get('duration') || undefined,
      fee: form.get('fee') ? Number(form.get('fee')) : undefined,
      imageUrl: form.get('imageUrl') || undefined,
      isFeatured: form.get('isFeatured') === 'on',
    });
    setShowForm(false);
    load();
  };

  if (loading) return <PageContainer><Skeleton className="h-48 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader
        title="Courses"
        description="Manage institute courses displayed on the website"
        actions={<Button onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : 'Add Course'}</Button>}
      />
      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div><Label>Name</Label><Input name="name" required /></div>
              <div><Label>Slug</Label><Input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" /></div>
              <div><Label>Duration</Label><Input name="duration" placeholder="6 months" /></div>
              <div><Label>Fee (₹)</Label><Input name="fee" type="number" min="0" /></div>
              <div className="sm:col-span-2"><Label>Description</Label><Input name="description" /></div>
              <div className="sm:col-span-2"><Label>Image URL</Label><Input name="imageUrl" type="url" /></div>
              <div className="flex items-center gap-2 sm:col-span-2">
                <input type="checkbox" name="isFeatured" id="isFeatured" />
                <Label htmlFor="isFeatured">Featured course</Label>
              </div>
              <div className="sm:col-span-2"><Button type="submit">Create Course</Button></div>
            </form>
          </CardContent>
        </Card>
      )}
      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">Duration</th>
              <th className="px-4 py-3 text-left font-medium">Fee</th>
              <th className="px-4 py-3 text-left font-medium">Featured</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => (
              <tr key={c.id} className="border-b">
                <td className="px-4 py-3">{c.name}</td>
                <td className="px-4 py-3 text-muted-foreground">{c.duration || '—'}</td>
                <td className="px-4 py-3">{c.fee != null ? `₹${Number(c.fee).toLocaleString()}` : '—'}</td>
                <td className="px-4 py-3"><Badge variant={c.isFeatured ? 'success' : 'secondary'}>{c.isFeatured ? 'Yes' : 'No'}</Badge></td>
              </tr>
            ))}
            {courses.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No courses yet</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </PageContainer>
  );
}
