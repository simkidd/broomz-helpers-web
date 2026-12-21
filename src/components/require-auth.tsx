"use client";

import { Loader2, ShieldAlert } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui";
import { useUser } from "@/hooks/use-user";
import type { Role } from "@/lib/api/types";

/** Client-side gate. The API still enforces every permission — this only avoids showing screens that would fail. */
export function RequireAuth({
  roles,
  loginPath,
  children,
}: {
  roles: Role[];
  loginPath: string;
  children: ReactNode;
}) {
  const { user, status } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  useEffect(() => {
    if (status === "anonymous")
      router.replace(`${loginPath}?next=${encodeURIComponent(pathname)}`);
  }, [status, router, loginPath, pathname]);
  if (status !== "authenticated")
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-paper px-4">
        <div
          role="status"
          aria-live="polite"
          className="flex w-full max-w-sm items-center gap-4 rounded-sm border-2 border-navy bg-white px-5 py-4 brutal-shadow-sm"
        >
          <span className="flex size-10 shrink-0 items-center justify-center border-2 border-navy bg-gold text-navy">
            <Loader2 className="size-5 animate-spin" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-navy">Checking your session</p>
            <p className="mt-0.5 text-xs text-muted">
              Verifying your account access…
            </p>
          </div>
        </div>
      </div>
    );
  if (user && !roles.includes(user.role)) {
    return (
      <div className="flex min-h-[65vh] items-center justify-center bg-paper px-4">
        <div className="w-full max-w-md rounded-sm border-2 border-navy bg-white p-8 text-center brutal-shadow-sm">
          <span className="mx-auto flex size-11 items-center justify-center border-2 border-navy bg-gold text-navy">
            <ShieldAlert className="size-5" aria-hidden />
          </span>
          <h1 className="mt-4 text-2xl">Access restricted</h1>
          <p className="mt-2 text-sm text-muted">
            Your account doesn’t have permission to view this page.
          </p>
          <Button href="/" className="mt-5" variant="outline">
            Back to the website
          </Button>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
