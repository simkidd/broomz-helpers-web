import type { Metadata } from "next";
import type { ReactNode } from "react";
import { EmpireLogo } from "@/components/site/header";

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main
      id="main"
      className="flex min-h-screen flex-col items-center justify-center gap-6 bg-navy px-4 py-10"
    >
      <EmpireLogo className="w-36! sm:w-40!" />
      <div className="w-full max-w-md">{children}</div>
    </main>
  );
}
