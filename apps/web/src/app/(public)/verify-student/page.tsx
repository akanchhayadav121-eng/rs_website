'use client';

import { useState } from 'react';
import { Button, Input, Label, Card, CardContent, CardHeader, CardTitle } from '@rs-digital/ui';
import { api, ApiError } from '@/lib/api-client';

export default function VerifyStudentPage() {
  const [code, setCode] = useState('');
  const [result, setResult] = useState<Awaited<ReturnType<typeof api.publicContent.verifyStudent>> | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResult(null);
    setLoading(true);
    try {
      const data = await api.publicContent.verifyStudent(code.trim());
      setResult(data);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Student Verification</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleVerify} className="space-y-4">
            <div>
              <Label htmlFor="code">Verification Code</Label>
              <Input id="code" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Enter student verify code" required />
            </div>
            <Button type="submit" disabled={loading}>{loading ? 'Verifying...' : 'Verify Student'}</Button>
          </form>
          {error && <p className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">{error}</p>}
          {result && (
            <div className="mt-6 rounded-md border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950">
              <p className="font-semibold text-green-800 dark:text-green-200">Verified Student</p>
              <dl className="mt-3 space-y-1 text-sm">
                <div><dt className="inline font-medium">Name: </dt><dd className="inline">{result.name}</dd></div>
                <div><dt className="inline font-medium">Admission No: </dt><dd className="inline">{result.admissionNo}</dd></div>
                <div><dt className="inline font-medium">Institute: </dt><dd className="inline">{result.institute}</dd></div>
                {result.course && <div><dt className="inline font-medium">Course: </dt><dd className="inline">{result.course}</dd></div>}
                {result.branch && <div><dt className="inline font-medium">Branch: </dt><dd className="inline">{result.branch}</dd></div>}
                {result.batchName && <div><dt className="inline font-medium">Batch: </dt><dd className="inline">{result.batchName}</dd></div>}
                <div><dt className="inline font-medium">Status: </dt><dd className="inline">{result.status}</dd></div>
              </dl>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
