import type { Metadata } from "next";
import { Suspense } from "react";
import { Wordmark } from "@/components/site/header";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-navy p-4">
      <div className="w-full max-w-md bg-white p-8">
        <Wordmark />
        <h1 className="mb-6 mt-6 text-2xl">Reset your password</h1>
        <Suspense>
          <ForgotPasswordForm audience="admin" />
        </Suspense>
      </div>
    </div>
  );
}
