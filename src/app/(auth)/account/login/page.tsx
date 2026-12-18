import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/auth-forms";

export const metadata: Metadata = {
  title: "Customer sign in",
  robots: { index: false },
};

export default function Page() {
  return (
    <div className="container-x grid min-h-[620px] place-items-center py-10">
      <div className="w-full max-w-md border-2 border-line bg-white p-6 brutal-shadow sm:p-9">
        <p className="text-sm font-black">Customer account</p>
        <h1 className="mb-6 mt-3 text-4xl">Sign in.</h1>
        <Suspense>
          <LoginForm audience="customer" />
        </Suspense>
      </div>
    </div>
  );
}
