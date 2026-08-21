import Link from 'next/link';
import { PageContainer, PageHeader, Button } from '@rs-digital/ui';

export default function UnauthorizedPage() {
  return (
    <PageContainer>
      <PageHeader
        title="Access Denied"
        description="You do not have permission to view this page."
        actions={<Button asChild><Link href="/dashboard">Back to Dashboard</Link></Button>}
      />
    </PageContainer>
  );
}
