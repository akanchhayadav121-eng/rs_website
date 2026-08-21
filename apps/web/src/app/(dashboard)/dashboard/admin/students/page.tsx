'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Button, Input, Label, Card, CardContent, Skeleton, Badge } from '@rs-digital/ui';
import { api, type StudentRow, type AdmissionRow, type Course } from '@/lib/api-client';
import { useAuthStore } from '@/stores/auth-store';

export default function StudentsAdminPage() {
  const { can } = useAuthStore();
  const [students, setStudents] = useState<StudentRow[]>([]);
  const [admissions, setAdmissions] = useState<AdmissionRow[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editStudent, setEditStudent] = useState<StudentRow | null>(null);

  const load = async () => {
    const [studentRes, courseList] = await Promise.all([
      api.students.list(),
      api.cms.courses(),
    ]);
    setStudents(studentRes.data);
    setCourses(courseList);
    if (can('students.list')) {
      try {
        const pending = await api.students.pendingAdmissions();
        setAdmissions(pending);
      } catch { /* optional */ }
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    await api.students.create({
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      email: form.get('email') || undefined,
      phone: form.get('phone') || undefined,
      courseId: form.get('courseId') || undefined,
      batchName: form.get('batchName') || undefined,
      rollNo: form.get('rollNo') || undefined,
      guardianName: form.get('guardianName') || undefined,
      guardianPhone: form.get('guardianPhone') || undefined,
    });
    setShowForm(false);
    load();
  };

  const handleUpdate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editStudent) return;
    const form = new FormData(e.currentTarget);
    await api.students.update(editStudent.id, {
      firstName: form.get('firstName'),
      lastName: form.get('lastName'),
      email: form.get('email') || undefined,
      phone: form.get('phone') || undefined,
      courseId: form.get('courseId') || undefined,
      batchName: form.get('batchName') || undefined,
      rollNo: form.get('rollNo') || undefined,
      status: form.get('status'),
    });
    setEditStudent(null);
    load();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Deactivate this student?')) return;
    await api.students.delete(id);
    load();
  };

  const handleApprove = async (id: string) => {
    await api.students.approveAdmission(id);
    load();
  };

  if (loading) return <PageContainer><Skeleton className="h-48 w-full" /></PageContainer>;

  return (
    <PageContainer>
      <PageHeader
        title="Students"
        description="Manage student records and admissions"
        actions={can('students.create') ? (
          <Button onClick={() => { setShowForm(!showForm); setEditStudent(null); }}>
            {showForm ? 'Cancel' : 'Add Student'}
          </Button>
        ) : undefined}
      />

      {admissions.length > 0 && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">Pending Online Admissions ({admissions.length})</h3>
            <div className="space-y-3">
              {admissions.map((a) => (
                <div key={a.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border p-3 text-sm">
                  <div>
                    <span className="font-medium">{a.firstName} {a.lastName}</span>
                    <span className="ml-2 text-muted-foreground">{a.email} · {a.phone}</span>
                    {a.course && <span className="ml-2 text-muted-foreground">· {a.course.name}</span>}
                  </div>
                  {can('students.create') && (
                    <Button size="sm" onClick={() => handleApprove(a.id)}>Approve</Button>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
              <div><Label>First Name</Label><Input name="firstName" required /></div>
              <div><Label>Last Name</Label><Input name="lastName" required /></div>
              <div><Label>Email</Label><Input name="email" type="email" /></div>
              <div><Label>Phone</Label><Input name="phone" /></div>
              <div><Label>Roll No</Label><Input name="rollNo" /></div>
              <div><Label>Batch</Label><Input name="batchName" /></div>
              <div>
                <Label>Course</Label>
                <select name="courseId" className="flex h-10 w-full rounded-md border px-3 text-sm">
                  <option value="">Select course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div><Label>Guardian Name</Label><Input name="guardianName" /></div>
              <div><Label>Guardian Phone</Label><Input name="guardianPhone" /></div>
              <div className="sm:col-span-2"><Button type="submit">Create Student</Button></div>
            </form>
          </CardContent>
        </Card>
      )}

      {editStudent && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <h3 className="mb-4 font-semibold">Edit {editStudent.firstName} {editStudent.lastName}</h3>
            <form onSubmit={handleUpdate} className="grid gap-4 sm:grid-cols-2">
              <div><Label>First Name</Label><Input name="firstName" defaultValue={editStudent.firstName} required /></div>
              <div><Label>Last Name</Label><Input name="lastName" defaultValue={editStudent.lastName} required /></div>
              <div><Label>Email</Label><Input name="email" type="email" defaultValue={editStudent.email || ''} /></div>
              <div><Label>Phone</Label><Input name="phone" defaultValue={editStudent.phone || ''} /></div>
              <div><Label>Roll No</Label><Input name="rollNo" defaultValue={editStudent.rollNo || ''} /></div>
              <div><Label>Batch</Label><Input name="batchName" defaultValue={editStudent.batchName || ''} /></div>
              <div>
                <Label>Course</Label>
                <select name="courseId" defaultValue={editStudent.course?.id || ''} className="flex h-10 w-full rounded-md border px-3 text-sm">
                  <option value="">Select course</option>
                  {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <Label>Status</Label>
                <select name="status" defaultValue={editStudent.status} className="flex h-10 w-full rounded-md border px-3 text-sm">
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                  <option value="GRADUATED">Graduated</option>
                  <option value="DROPPED">Dropped</option>
                </select>
              </div>
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit">Save</Button>
                <Button type="button" variant="outline" onClick={() => setEditStudent(null)}>Cancel</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      <div className="rounded-lg border">
        <table className="w-full text-sm">
          <thead className="border-b bg-muted/50">
            <tr>
              <th className="px-4 py-3 text-left font-medium">Admission No</th>
              <th className="px-4 py-3 text-left font-medium">Name</th>
              <th className="px-4 py-3 text-left font-medium">Course</th>
              <th className="px-4 py-3 text-left font-medium">Batch</th>
              <th className="px-4 py-3 text-left font-medium">Status</th>
              <th className="px-4 py-3 text-left font-medium">Verify Code</th>
              <th className="px-4 py-3 text-left font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => (
              <tr key={student.id} className="border-b">
                <td className="px-4 py-3 font-mono text-xs">{student.admissionNo}</td>
                <td className="px-4 py-3">{student.firstName} {student.lastName}</td>
                <td className="px-4 py-3 text-muted-foreground">{student.course?.name || '—'}</td>
                <td className="px-4 py-3 text-muted-foreground">{student.batchName || '—'}</td>
                <td className="px-4 py-3"><Badge variant={student.status === 'ACTIVE' ? 'success' : 'secondary'}>{student.status}</Badge></td>
                <td className="px-4 py-3 font-mono text-xs">{student.verifyCode}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-2">
                    {can('students.update') && (
                      <Button variant="outline" size="sm" onClick={() => { setEditStudent(student); setShowForm(false); }}>Edit</Button>
                    )}
                    {can('students.delete') && (
                      <Button variant="outline" size="sm" onClick={() => handleDelete(student.id)}>Delete</Button>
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
