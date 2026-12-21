"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { Toaster } from "sonner";
import { ApiError } from "@/lib/api/client";

export function Providers({ children }: { children: ReactNode }) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 30_000,
            retry: (n, err) =>
              !(
                err instanceof ApiError &&
                err.status >= 400 &&
                err.status < 500
              ) && n < 2,
            refetchOnWindowFocus: false,
          },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      {children}
      <Toaster
        position="top-right"
        closeButton
        style={{ zIndex: 9999 }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "flex w-full items-start gap-3 rounded-sm border-2 border-navy bg-white px-4 py-3 text-ink brutal-shadow-sm font-sans",
            title: "text-sm font-bold text-navy leading-snug",
            description: "mt-0.5 text-xs text-muted leading-snug",
            icon: "mt-0.5 shrink-0 text-navy",
            closeButton:
              "order-last ml-auto shrink-0 rounded-sm border-2 border-navy bg-white p-1 text-navy hover:bg-paper transition-colors",
            actionButton:
              "shrink-0 rounded-sm border-2 border-navy bg-gold px-2.5 py-1 text-xs font-bold text-navy hover:bg-gold/80",
            cancelButton:
              "shrink-0 rounded-sm border-2 border-navy bg-white px-2.5 py-1 text-xs font-bold text-navy hover:bg-paper",
            success: "!bg-[#eefbf3] [&_[data-icon]]:text-emerald-700",
            error: "!bg-[#fef2f2] [&_[data-icon]]:text-red-700",
            warning: "!bg-[#fef9ec] [&_[data-icon]]:text-amber-700",
            info: "!bg-[#eef4ff] [&_[data-icon]]:text-navy",
          },
        }}
      />
    </QueryClientProvider>
  );
}
