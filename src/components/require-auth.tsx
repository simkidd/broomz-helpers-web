"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Button, Spinner } from "@/components/ui";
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
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner label="Checking your session" />
      </div>
    );
  if (user && !roles.includes(user.role)) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <h1 className="text-2xl">Access restricted</h1>
        <p className="mt-2 text-muted">
          Your account doesn’t have permission to view this page.
        </p>
        <Button href="/" className="mt-5" variant="outline">
          Back to the website
        </Button>
      </div>
    );
  }
  return <>{children}</>;
}
