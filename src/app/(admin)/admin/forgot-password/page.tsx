import type { Metadata } from "next";
import { Suspense } from "react";
import { EmpireLogo } from "@/components/site/header";
import { ForgotPasswordForm } from "@/components/auth-forms";

export const metadata: Metadata = { title: "Reset your password" };

export default function Page() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy p-4">
      <EmpireLogo className="w-36! sm:w-40!" />
      <div className="w-full max-w-md bg-white p-8">
        <h1 className="mb-6 text-2xl">Reset your password</h1>
        <Suspense>
          <ForgotPasswordForm audience="admin" />
        </Suspense>
      </div>
    </div>
  );
}
