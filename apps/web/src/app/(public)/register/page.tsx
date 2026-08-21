'use client';

import { useState } from 'react';
import { PageHeader, Button, Input, Label, Card, CardContent, CardHeader, CardTitle } from '@rs-digital/ui';
import { api, ApiError } from '@/lib/api-client';

export default function RegisterPage() {
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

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
            <p className="mt-2 text-muted-foreground">Your registration request has been received. We will contact you shortly.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Create an account</CardTitle>
          <p className="text-sm text-muted-foreground">Register for a student portal, parent access, or staff account as a new user.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
            {error && <p className="sm:col-span-2 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
            <div>
              <Label>First name</Label>
              <Input name="firstName" required />
            </div>
            <div>
              <Label>Last name</Label>
              <Input name="lastName" required />
            </div>
            <div>
              <Label>Email</Label>
              <Input name="email" type="email" required />
            </div>
            <div>
              <Label>Phone</Label>
              <Input name="phone" type="tel" required />
            </div>
            <div className="sm:col-span-2">
              <Label>Password</Label>
              <Input name="password" type="password" required minLength={6} />
            </div>
            <div className="sm:col-span-2">
              <Label>Role</Label>
              <select name="role" className="flex h-10 w-full rounded-md border px-3 text-sm" required>
                <option value="student">Student</option>
                <option value="admin">Admin</option>
                <option value="management">Management</option>
                <option value="franchise">Franchise</option>
                <option value="library">Library</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <Button type="submit" disabled={loading}>{loading ? 'Submitting...' : 'Create account'}</Button>
            </div>
          </form>
          <p className="mt-4 text-center text-sm text-muted-foreground">Registration will be confirmed via email.</p>
        </CardContent>
      </Card>
    </div>
  );
}
