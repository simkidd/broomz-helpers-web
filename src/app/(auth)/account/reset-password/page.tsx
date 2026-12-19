import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ResetPasswordForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } };

export default function Page() {
  return (
    <div className="w-full border border-line bg-white p-8">
      <h1 className="mb-6 text-3xl">Choose a new password</h1>
      <Suspense><ResetPasswordForm audience="customer" /></Suspense>
    </div>
  );
}
