"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, LayoutDashboard, PackageCheck, UserRound } from "lucide-react";
import { cn } from "@/lib/format";

const links = [
  { href: "/account", label: "Overview", Icon: LayoutDashboard },
  { href: "/account/bookings", label: "Bookings", Icon: CalendarDays },
  { href: "/account/product-orders", label: "Product requests", Icon: PackageCheck },
  { href: "/account/profile", label: "Profile & security", Icon: UserRound },
];

export function CustomerAccountNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Customer account" className="mb-8 border-b-2 border-line">
      <ul className="flex flex-wrap gap-2">
        {links.map(({ href, label, Icon }) => {
          const active =
            pathname === href || (href !== "/account" && pathname.startsWith(`${href}/`));
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center gap-2 border-b-4 px-3 py-2 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold",
                  active
                    ? "border-gold text-navy"
                    : "border-transparent text-muted hover:text-navy",
                )}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
