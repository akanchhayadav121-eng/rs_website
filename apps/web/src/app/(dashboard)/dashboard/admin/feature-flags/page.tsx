'use client';

import { useEffect, useState } from 'react';
import { PageContainer, PageHeader, Skeleton, Badge } from '@rs-digital/ui';
import { api, type FeatureFlag } from '@/lib/api-client';

export default function FeatureFlagsPage() {
  const [flags, setFlags] = useState<FeatureFlag[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.cms.featureFlags().then(setFlags).finally(() => setLoading(false));
  }, []);

  const toggle = async (key: string, enabled: boolean) => {
    await api.cms.updateFeatureFlag(key, !enabled);
    setFlags((prev) => prev.map((f) => (f.key === key ? { ...f, enabled: !enabled } : f)));
  };

  return (
    <PageContainer>
      <PageHeader title="Feature Flags" description="Enable or disable ERP modules" />
      {loading ? <Skeleton className="h-48 w-full" /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {flags.map((flag) => (
            <button
              key={flag.key}
              onClick={() => toggle(flag.key, flag.enabled)}
              className="flex items-center justify-between rounded-lg border p-4 text-left transition-colors hover:bg-accent"
            >
              <div>
                <p className="font-medium">{flag.name}</p>
                <p className="text-xs text-muted-foreground">{flag.key}</p>
              </div>
              <Badge variant={flag.enabled ? 'success' : 'secondary'}>{flag.enabled ? 'ON' : 'OFF'}</Badge>
            </button>
          ))}
        </div>
      )}
    </PageContainer>
  );
}
