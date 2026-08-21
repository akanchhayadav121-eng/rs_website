'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Skeleton } from '@rs-digital/ui';
import { api, type AuditRow } from '@/lib/api-client';

export default function AuditLogsPage() {
  const [logs, setLogs] = useState<AuditRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.audit.list().then((res) => setLogs(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <PageContainer>
      <PageHeader title="Audit Logs" description="System activity and change history" />
      {loading ? <Skeleton className="h-48 w-full" /> : (
        <div className="rounded-lg border">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-3 text-left font-medium">Action</th>
                <th className="px-4 py-3 text-left font-medium">Entity</th>
                <th className="px-4 py-3 text-left font-medium">User</th>
                <th className="px-4 py-3 text-left font-medium">Date</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b">
                  <td className="px-4 py-3">{log.action}</td>
                  <td className="px-4 py-3 text-muted-foreground">{log.entity}{log.entityId ? ` #${log.entityId.slice(0, 8)}` : ''}</td>
                  <td className="px-4 py-3">{log.user ? `${log.user.firstName} ${log.user.lastName}` : 'System'}</td>
                  <td className="px-4 py-3 text-muted-foreground">{new Date(log.createdAt).toLocaleString()}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr><td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">No audit logs yet</td></tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </PageContainer>
  );
}
