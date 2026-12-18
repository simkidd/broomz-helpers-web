"use client";

import { Button } from "@/components/ui";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main
      id="main"
      className="flex min-h-screen items-center justify-center bg-paper p-6 text-center"
    >
      <div>
        <h1 className="text-3xl">Something went wrong</h1>
        <p className="mt-3 text-muted">
          Please try again. If it keeps happening, call us on 09073158159.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Button variant="gold" onClick={reset}>
            Try again
          </Button>
          <Button href="/" variant="outline">
            Homepage
          </Button>
        </div>
      </div>
    </main>
  );
}
