"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  ChevronDown,
  Menu,
  Phone,
  X,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui";
import { BRAND } from "@/lib/env";
import { cn, telHref } from "@/lib/format";
import { useUser } from "@/hooks/use-user";
import { useProductCartStore } from "@/stores/product-cart.store";

export interface NavCategory {
  name: string;
  slug: string;
}

export function Wordmark({ light }: { light?: boolean }) {
  return (
    <Link
      href="/"
      className="group flex flex-col leading-none"
      aria-label={`${BRAND.name} — home`}
    >
      <span
        className={cn(
          "font-serif text-xl font-black",
          light ? "text-white" : "text-navy",
        )}
      >
        BROOMZ <span className="text-gold">HELPERS</span>
      </span>
      <span
        className={cn(
          "mt-1 text-xs font-bold",
          light ? "text-white/70" : "text-muted",
        )}
      >
        Broomz Empire Limited
      </span>
    </Link>
  );
}

export function EmpireLogo({ className }: { className?: string }) {
  return (
    <Link
      href="/"
      aria-label="Broomz Empire home"
      className={cn("inline-flex w-44 shrink-0", className)}
    >
      <Image
        src="/images/broomz-empire-gold-logo.png"
        alt="Broomz Empire"
        width={1126}
        height={370}
        className="h-auto w-full object-contain"
      />
    </Link>
  );
}

function CartNavLink({ mobile = false }: { mobile?: boolean }) {
  const count = useProductCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const pathname = usePathname();

  return (
    <Link
      href="/cart"
      aria-current={pathname === "/cart" ? "page" : undefined}
      aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
      className={
        mobile
          ? "flex min-h-20 items-center justify-between border-b-2 border-line py-4 text-xl font-black"
          : "inline-flex items-center gap-2 px-2 py-2 text-sm font-medium text-navy hover:text-gold-dark"
      }
    >
      <span className="flex items-center gap-2">
        <ShoppingCart className="size-5" aria-hidden />
        {mobile ? `05  Cart (${count})` : "Cart"}
      </span>
      {!mobile && (
        <span className="min-w-6 border border-navy px-1 text-center text-xs tabular-nums">
          {count}
        </span>
      )}
      {mobile && <ArrowRight className="size-5" aria-hidden />}
    </Link>
  );
}

export function SiteHeader({
  categories,
  phone,
}: {
  categories: NavCategory[];
  phone: string;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dd, setDd] = useState(false);
  const [mobileServices, setMobileServices] = useState(false);
  const { user, status } = useUser();

  // Close menus after navigating (adjusting state during render avoids an effect)
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setDd(false);
    setMobileServices(false);
  }
  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [open]);
  useEffect(() => {
    if (!useProductCartStore.persist.hasHydrated())
      void useProductCartStore.persist.rehydrate();
  }, []);

  const link = (href: string, label: string) => (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={cn(
        "px-3 py-2 text-sm font-medium transition-colors hover:text-gold-dark",
        pathname === href ? "text-gold-dark" : "text-navy",
      )}
    >
      {label}
    </Link>
  );

  return (
    <header
      className={cn(
        "z-40 border-b-2 border-line bg-paper",
        open ? "fixed inset-x-0 top-0" : "sticky top-0",
      )}
    >
      <div className="container-x flex h-16 items-center justify-between gap-4 lg:h-18">
        <EmpireLogo className="w-28! sm:w-32!" />
        <nav aria-label="Main" className="hidden items-center lg:flex">
          {link("/", "Home")}
          {link("/about", "About")}
          <div
            className="relative"
            onMouseEnter={() => setDd(true)}
            onMouseLeave={() => setDd(false)}
          >
            <button
              className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-navy hover:text-gold-dark"
              aria-expanded={dd}
              aria-haspopup="true"
              onClick={() => setDd((v) => !v)}
              onKeyDown={(e) => e.key === "Escape" && setDd(false)}
            >
              Services <ChevronDown className="size-4" aria-hidden />
            </button>
            {dd && (
              <div className="absolute left-0 top-full w-72 border-2 border-line bg-white py-2 brutal-shadow-sm">
                {categories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/services/${c.slug}`}
                    className="block px-4 py-2 text-sm text-navy hover:bg-paper hover:text-gold-dark"
                  >
                    {c.name}
                  </Link>
                ))}
                <Link
                  href="/services"
                  className="mt-1 block border-t border-line px-4 py-2 text-sm font-semibold text-gold-dark"
                >
                  All services →
                </Link>
              </div>
            )}
          </div>
          {link("/products", "Products")}
          {link("/contact", "Contact")}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <CartNavLink />
          {status === "authenticated" && user ? (
            <Button
              href={user.role === "CUSTOMER" ? "/account" : "/admin"}
              variant="outline"
              size="sm"
            >
              {user.role === "CUSTOMER" ? "My account" : "Dashboard"}
            </Button>
          ) : (
            <Button href="/account/login" variant="ghost" size="sm">
              Sign in
            </Button>
          )}
          <Button href="/booking" variant="gold">
            Book a Service
          </Button>
        </div>
        <button
          className="p-2 lg:hidden"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? (
            <X className="size-6 text-navy" />
          ) : (
            <Menu className="size-6 text-navy" />
          )}
        </button>
      </div>

      {open && (
        <div
          id="mobile-menu"
          className="fixed inset-x-0 top-16 bottom-0 z-50 overflow-y-auto overscroll-contain bg-navy text-white lg:hidden"
        >
          <nav aria-label="Mobile" className="flex min-h-full flex-col">
            <div className="container-x grid grid-cols-1 border-b-2 border-line">
              <Link
                href="/"
                aria-current={pathname === "/" ? "page" : undefined}
                className="flex min-h-20 items-center justify-between border-r-2 border-line py-4 text-xl font-black"
              >
                <span>01&nbsp; Home</span>
                <ArrowRight className="size-5" />
              </Link>
              <Link
                href="/about"
                aria-current={pathname === "/about" ? "page" : undefined}
                className="flex min-h-20 items-center justify-between py-4 text-xl font-black"
              >
                <span>02&nbsp; About</span>
                <ArrowRight className="size-5" />
              </Link>
            </div>

            <div className="border-b-2 border-line bg-paper text-navy">
              <button
                type="button"
                aria-expanded={mobileServices}
                aria-controls="mobile-services"
                onClick={() => setMobileServices((value) => !value)}
                className="container-x flex min-h-20 w-full items-center justify-between text-left bg-navy text-white"
              >
                <span className="flex items-center gap-4 text-xl font-black">
                  03&nbsp; Services
                </span>
                <ChevronDown
                  className={cn(
                    "size-6 transition-transform",
                    mobileServices && "rotate-180",
                  )}
                />
              </button>
              {mobileServices && (
                <div
                  id="mobile-services"
                  className="container-x grid grid-cols-2 border-t-2 border-line py-3"
                >
                  {categories.map((category, index) => (
                    <Link
                      key={category.slug}
                      href={`/services/${category.slug}`}
                      className="min-h-14 border-b-2 border-line py-3 pr-3 text-sm font-bold odd:border-r-2 odd:border-line even:pl-3"
                    >
                      <span className="mr-2 text-xs">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      {category.name}
                    </Link>
                  ))}
                  <Link
                    href="/services"
                    className="col-span-2 mt-3 flex min-h-12 items-center justify-between border-2 border-navy bg-gold px-4 text-sm font-black brutal-shadow-sm"
                  >
                    View all services <ArrowRight className="size-5" />
                  </Link>
                </div>
              )}
            </div>

            <div className="container-x grid grid-cols-1 border-b-2 border-line">
              <Link
                href="/products"
                aria-current={pathname === "/products" ? "page" : undefined}
                className="flex min-h-20 items-center justify-between border-r-2 border-line py-4 text-xl font-black"
              >
                <span>04&nbsp; Products</span>
                <ArrowRight className="size-5" />
              </Link>
              <CartNavLink mobile />
              <Link
                href="/contact"
                aria-current={pathname === "/contact" ? "page" : undefined}
                className="flex min-h-20 items-center justify-between py-4 text-xl font-black"
              >
                <span>06&nbsp; Contact</span>
                <ArrowRight className="size-5" />
              </Link>
            </div>

            <div className="container-x mt-auto py-5">
              <Button
                href="/booking"
                variant="gold"
                size="lg"
                className="w-full"
              >
                Book a Service <ArrowRight className="size-5" />
              </Button>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link
                  href={
                    status === "authenticated" && user
                      ? user.role === "CUSTOMER"
                        ? "/account"
                        : "/admin"
                      : "/account/login"
                  }
                  className="flex min-h-12 items-center justify-center border-2 border-white bg-navy text-sm font-black"
                >
                  {status === "authenticated" ? "My account" : "Sign in"}
                </Link>
                <a
                  href={telHref(phone)}
                  className="flex min-h-12 items-center justify-center gap-2 border-2 border-white text-sm font-black"
                >
                  <Phone className="size-4" />
                  Call us
                </a>
              </div>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
