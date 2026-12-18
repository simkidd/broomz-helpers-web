import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/site/header";
import { ResetPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Choose a new password" };

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy p-4">
      <div className="w-full max-w-md bg-white p-8">
        <Wordmark />
        <h1 className="mb-6 mt-6 text-2xl">Choose a new password</h1>
        <Suspense>
          <ResetPasswordForm audience="admin" />
        </Suspense>
      </div>
    </div>
  );
}
