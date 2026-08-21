'use client';

import { useEffect, useState } from 'react';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle } from '@rs-digital/ui';
import { api, type Course, ApiError } from '@/lib/api-client';

export default function OnlineAdmissionPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.public.courses().then(setCourses).catch(() => {});
  }, []);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const form = new FormData(e.currentTarget);
    try {
      await api.publicContent.submitAdmission({
        firstName: form.get('firstName'),
        lastName: form.get('lastName'),
        email: form.get('email'),
        phone: form.get('phone'),
        courseId: form.get('courseId') || undefined,
        preferredBatch: form.get('preferredBatch') || undefined,
        guardianName: form.get('guardianName') || undefined,
        guardianPhone: form.get('guardianPhone') || undefined,
      });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Submission failed');
    } finally {
      setLoading(false);
    }
  };

  if (submitted) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <Card>
          <CardContent className="p-8">
            <h2 className="text-xl font-semibold">Application Submitted</h2>
            <p className="mt-2 text-muted-foreground">Your online admission request has been received. We will contact you shortly.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Online Admission</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {error && <p className="sm:col-span-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            <div><Label>First Name</Label><Input name="firstName" required /></div>
            <div><Label>Last Name</Label><Input name="lastName" required /></div>
            <div><Label>Email</Label><Input name="email" type="email" required /></div>
            <div><Label>Phone</Label><Input name="phone" required /></div>
            <div>
              <Label>Course</Label>
              <select name="courseId" className="flex h-10 w-full rounded-md border px-3 text-sm">
                <option value="">Select course</option>
                {courses.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div><Label>Preferred Batch</Label><Input name="preferredBatch" /></div>
            <div><Label>Guardian Name</Label><Input name="guardianName" /></div>
            <div><Label>Guardian Phone</Label><Input name="guardianPhone" /></div>
            <div className="sm:col-span-2"><Button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Submit Application'}</Button></div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
