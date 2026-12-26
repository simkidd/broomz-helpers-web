import type { ReactNode } from "react";
import { cn } from "@/lib/format";

export function PageHero({
  tone = "navy",
  eyebrow,
  title,
  description,
  children,
}: {
  tone?: "navy" | "gold";
  eyebrow: string;
  title: string;
  description?: string;
  children?: ReactNode;
}) {
  const isNavy = tone === "navy";
  const hasAside = Boolean(description || children);

  return (
    <section
      className={cn(
        "border-b-2 border-line",
        isNavy ? "bg-navy text-white" : "bg-gold text-navy",
      )}
    >
      <div className="container-x grid gap-8 py-12 lg:grid-cols-12 lg:py-16">
        <div className={hasAside ? "lg:col-span-8" : "lg:col-span-10"}>
          <p
            className={cn(
              "inline-block border-2 px-3 py-1 text-xs font-black uppercase tracking-wider",
              isNavy
                ? "border-gold bg-navy text-gold"
                : "border-navy bg-paper text-navy",
            )}
          >
            {eyebrow}
          </p>
          <h1
            className={cn(
              "mt-4 max-w-[16ch] text-5xl leading-[0.92] sm:text-6xl",
              isNavy ? "!text-white" : "text-navy",
            )}
          >
            {title}
          </h1>
        </div>

        {hasAside && (
          <div className="flex flex-col justify-end gap-4 lg:col-span-4">
            {description && (
              <p
                className={cn(
                  "text-base leading-relaxed",
                  isNavy ? "text-white/80" : "text-navy/85",
                )}
              >
                {description}
              </p>
            )}
            {children}
          </div>
        )}
      </div>
    </section>
  );
}
