"use client";

import {
  BarChart3,
  CalendarDays,
  CreditCard,
  History,
  Home,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  ShieldCheck,
  ShoppingBag,
  Settings,
  Users,
  Wrench,
  X,
  ClipboardList,
  UserCog,
  Layers,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { EmpireLogo } from "@/components/site/header";
import { RequireAuth } from "@/components/require-auth";
import { useUser } from "@/hooks/use-user";
import { ConfirmDialog } from "@/components/ui";
import { cn, titleCase } from "@/lib/format";
import { MANAGEMENT_ROLES, STAFF_ROLES, type Role } from "@/lib/api/types";

const NAV: {
  href: string;
  label: string;
  icon: typeof BarChart3;
  roles: Role[];
}[] = [
  {
    href: "/admin",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/bookings",
    label: "Bookings",
    icon: ClipboardList,
    roles: STAFF_ROLES,
  },
  {
    href: "/admin/calendar",
    label: "Calendar",
    icon: CalendarDays,
    roles: STAFF_ROLES,
  },
  {
    href: "/admin/services",
    label: "Services",
    icon: Wrench,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/categories",
    label: "Categories",
    icon: Layers,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/products",
    label: "Products",
    icon: Package,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/product-orders",
    label: "Product orders",
    icon: ShoppingBag,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/staff",
    label: "Staff",
    icon: UserCog,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/users",
    label: "Users",
    icon: ShieldCheck,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/customers",
    label: "Customers",
    icon: Users,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/payments",
    label: "Payments",
    icon: CreditCard,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/enquiries",
    label: "Enquiries",
    icon: Inbox,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/portfolio",
    label: "Our work",
    icon: ImageIcon,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/testimonials",
    label: "Reviews",
    icon: MessageSquareQuote,
    roles: MANAGEMENT_ROLES,
  },
  {
    href: "/admin/settings",
    label: "Settings",
    icon: Settings,
    roles: ["SUPER_ADMIN"],
  },
  {
    href: "/admin/audit-logs",
    label: "Audit logs",
    icon: History,
    roles: ["SUPER_ADMIN"],
  },
];

function Shell({ children }: { children: ReactNode }) {
  const { user, logout } = useUser();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const items = NAV.filter((n) => user && n.roles.includes(user.role));
  const nav = (
    <nav
      aria-label="Admin"
      className="scrollbar-hidden min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain p-3"
    >
      {items.map((n) => {
        const active =
          n.href === "/admin"
            ? pathname === "/admin"
            : pathname.startsWith(n.href);
        return (
          <Link
            key={n.href}
            href={n.href}
            onClick={() => setOpen(false)}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-none border-2 px-3 py-2.5 text-sm font-bold",
              active
                ? "border-gold bg-gold text-navy brutal-shadow-sm"
                : "border-transparent text-white/75 hover:border-white hover:text-white",
            )}
          >
            <n.icon className="size-4" aria-hidden />
            {n.label}
          </Link>
        );
      })}
    </nav>
  );
  const siteLink = (
    <div className="shrink-0 border-t border-white/10 px-3 py-2">
      <Link
        href="/"
        onClick={() => setOpen(false)}
        target="_blank"
        className="flex items-center gap-3 border-2 border-transparent px-3 py-2.5 text-sm font-bold text-white/75 hover:border-white hover:text-white"
      >
        <Home className="size-4" aria-hidden />
        View site
      </Link>
    </div>
  );
  const foot = (
    <div className="shrink-0 border-t border-white/10 p-4">
      <div className="flex min-w-0 items-center gap-3">
        <span
          aria-hidden
          className="flex size-9 shrink-0 items-center justify-center border border-white/20 bg-white/10 text-sm font-bold text-gold"
        >
          {user?.firstName?.charAt(0).toUpperCase() ?? (
            <UserCog className="size-4" />
          )}
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">
            {user?.firstName} {user?.lastName}
          </p>
          <p className="mt-0.5 truncate text-xs text-white/65">
            {user && titleCase(user.role)}
          </p>
        </div>
      </div>
      <div className="mt-4">
        <button
          onClick={() => setLogoutConfirmOpen(true)}
          className="flex w-full items-center justify-center gap-1.5 border border-white/20 px-3 py-2 text-xs font-semibold text-white/80 hover:border-red-300/70 hover:bg-red-950/30 hover:text-white"
        >
          <LogOut className="size-3.5" aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  );
  return (
    <div className="min-h-screen bg-paper lg:pl-60">
      <aside className="hidden flex-col overflow-hidden border-r-2 border-line bg-navy lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 lg:flex lg:w-60">
        <div className="shrink-0 border-b border-white/10 p-5">
          <EmpireLogo className="w-36!" />
        </div>
        {nav}
        {siteLink}
        {foot}
      </aside>
      <header className="sticky top-0 z-50 flex items-center justify-between bg-navy px-4 py-2 lg:hidden">
        <EmpireLogo className="w-32!" />
        <button
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="p-2 text-white"
        >
          {open ? <X /> : <Menu />}
        </button>
      </header>
      {open && (
        <div className="fixed inset-x-0 top-[3.6rem] bottom-0 z-40 flex flex-col overflow-hidden bg-navy lg:hidden">
          {nav}
          {siteLink}
          {foot}
        </div>
      )}
      <main id="main" className="min-w-0 p-4 sm:p-6 lg:p-8">
        {children}
      </main>
      <ConfirmDialog
        open={logoutConfirmOpen}
        onClose={() => setLogoutConfirmOpen(false)}
        onConfirm={() => {
          setLogoutConfirmOpen(false);
          void logout();
        }}
        title="Sign out?"
        message="Are you sure you want to sign out of the admin dashboard?"
        confirmLabel="Sign out"
      />
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <RequireAuth roles={STAFF_ROLES} loginPath="/admin/login">
      <Shell>{children}</Shell>
    </RequireAuth>
  );
}

export function AdminTitle({
  title,
  children,
}: {
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-6 flex min-w-0 flex-col gap-3 border-b-2 border-line pb-4 xl:flex-row xl:items-center xl:justify-between">
      <h1 className="min-w-0 text-3xl sm:text-4xl">{title}</h1>
      {children && (
        <div className="flex w-full min-w-0 flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center xl:w-auto xl:justify-end">
          {children}
        </div>
      )}
    </div>
  );
}
