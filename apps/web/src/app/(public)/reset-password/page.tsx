'use client';

import { Suspense } from 'react';
import { Skeleton } from '@rs-digital/ui';
import { ResetPasswordForm } from './reset-password-form';

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="flex min-h-[80vh] items-center justify-center"><Skeleton className="h-48 w-full max-w-md" /></div>}>
      <ResetPasswordForm />
    </Suspense>
  );
}
