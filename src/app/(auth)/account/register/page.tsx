import type { Metadata } from 'next';
import { Suspense } from 'react';
import { RegisterForm } from '@/components/auth-forms';

export const metadata: Metadata = { title: 'Create an account', robots: { index: false } };

export default function Page() {
  return (
    <div className="container-x py-14 lg:py-20">
      <div className="mx-auto max-w-md border border-line bg-white p-8">
        <h1 className="mb-6 text-3xl">Create an account</h1>
        <Suspense><RegisterForm  /></Suspense>
      </div>
    </div>
  );
}
