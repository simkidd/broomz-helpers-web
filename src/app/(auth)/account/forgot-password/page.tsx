import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ForgotPasswordForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } };

export default function Page() {
  return (
    <div className="w-full border border-line bg-white p-8">
      <h1 className="mb-6 text-3xl">Reset your password</h1>
      <Suspense><ForgotPasswordForm audience="customer" /></Suspense>
    </div>
  );
}
