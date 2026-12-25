"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Menu,
  Search,
  ShoppingCart,
  Truck,
  User,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { EmpireLogo } from "@/components/site/header";
import { useUser } from "@/hooks/use-user";
import { cn } from "@/lib/format";
import { useProductCartStore } from "@/stores/product-cart.store";

export function StoreHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get("search") ?? "";
  const { user, status } = useUser();
  const count = useProductCartStore((state) =>
    state.items.reduce((total, item) => total + item.quantity, 0),
  );
  const [open, setOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  const [query, setQuery] = useState(urlSearch);

  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }
  if (lastUrlSearch !== urlSearch) {
    setLastUrlSearch(urlSearch);
    setQuery(urlSearch);
  }

  useEffect(() => {
    if (!useProductCartStore.persist.hasHydrated())
      void useProductCartStore.persist.rehydrate();
  }, []);

  const submitSearch = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = query.trim();
    const next = new URLSearchParams(
      pathname === "/products" ? searchParams.toString() : "",
    );
    next.delete("page");
    if (trimmed) next.set("search", trimmed);
    else next.delete("search");
    const qs = next.toString();
    router.push(qs ? `/products?${qs}` : "/products");
    setOpen(false);
  };

  const clearSearch = () => {
    setQuery("");
    if (pathname === "/products") {
      const next = new URLSearchParams(searchParams.toString());
      next.delete("search");
      next.delete("page");
      const qs = next.toString();
      router.push(qs ? `/products?${qs}` : "/products");
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b-2 border-line bg-white">
      <div className="border-b border-line/20 bg-navy text-white">
        <div className="container-x flex h-9 items-center justify-between gap-4 text-xs">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-semibold text-white/85 hover:text-gold"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to Broomz Helpers
          </Link>
          <p className="hidden text-white/75 sm:block">
            Paystack &amp; Bank Transfer accepted · Scheduled delivery or pickup
          </p>
          <Link
            href="/product-orders/track"
            className="inline-flex items-center gap-1.5 font-semibold text-gold hover:underline"
          >
            <Truck className="size-3.5" aria-hidden />
            Track order
          </Link>
        </div>
      </div>

      <div className="container-x flex h-16 items-center justify-between gap-4">
        <div className="flex shrink-0 items-center gap-2.5">
          <EmpireLogo className="w-28! sm:w-32!" />
          <Link
            href="/products"
            className="border-2 border-navy bg-gold px-2 py-0.5 text-[11px] font-black uppercase tracking-wider text-navy"
          >
            Store
          </Link>
        </div>

        <form
          onSubmit={submitSearch}
          role="search"
          className="hidden max-w-md flex-1 items-center lg:flex"
        >
          <div className="relative flex w-full items-center">
            <Search
              className="pointer-events-none absolute left-3 size-4 text-muted"
              aria-hidden
            />
            <label htmlFor="store-header-search" className="sr-only">
              Search store
            </label>
            <input
              id="store-header-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search detergents, tools, equipment…"
              className="h-10 w-full border-2 border-navy bg-paper pl-9 pr-8 text-sm focus:bg-white"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={clearSearch}
                className="absolute right-[4.5rem] p-1 text-muted hover:text-navy"
              >
                <X className="size-3.5" aria-hidden />
              </button>
            )}
            <button
              type="submit"
              className="h-10 shrink-0 border-2 border-l-0 border-navy bg-navy px-4 text-xs font-bold text-white hover:bg-corporate"
            >
              Search
            </button>
          </div>
        </form>

        <nav aria-label="Store" className="hidden items-center gap-2 lg:flex">
          <Link
            href="/products"
            className={cn(
              "px-3 py-2 text-sm font-semibold hover:text-gold-dark",
              pathname === "/products"
                ? "text-gold-dark underline underline-offset-4"
                : "text-navy",
            )}
          >
            Shop
          </Link>
          <Link
            href={
              status === "authenticated" && user
                ? user.role === "CUSTOMER"
                  ? "/account/product-orders"
                  : "/admin/product-orders"
                : "/account/login"
            }
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-navy hover:text-gold-dark"
          >
            <User className="size-4" aria-hidden />
            {status === "authenticated" ? "My orders" : "Sign in"}
          </Link>
          <Link
            href="/cart"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            className="inline-flex items-center gap-2 border-2 border-navy bg-gold px-3.5 py-2 text-sm font-black text-navy brutal-shadow-sm hover:bg-gold/90"
          >
            <ShoppingCart className="size-4" aria-hidden />
            <span>Cart</span>
            <span className="min-w-5 border border-navy bg-white px-1 text-center text-xs tabular-nums">
              {count}
            </span>
          </Link>
        </nav>

        <div className="flex items-center gap-2 lg:hidden">
          <Link
            href="/cart"
            aria-label={`Cart, ${count} item${count === 1 ? "" : "s"}`}
            className="inline-flex items-center gap-1.5 border-2 border-navy bg-gold px-2.5 py-1.5 text-xs font-black text-navy"
          >
            <ShoppingCart className="size-4" aria-hidden />
            <span className="tabular-nums">{count}</span>
          </Link>
          <button
            type="button"
            aria-label={open ? "Close store menu" : "Open store menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="p-2 text-navy"
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t-2 border-line bg-paper p-4 lg:hidden">
          <form onSubmit={submitSearch} role="search" className="flex">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products…"
              className="h-10 min-w-0 flex-1 border-2 border-navy bg-white px-3 text-sm"
            />
            <button
              type="submit"
              className="h-10 border-2 border-l-0 border-navy bg-navy px-4 text-xs font-bold text-white"
            >
              Search
            </button>
          </form>
          <nav className="mt-4 flex flex-col divide-y divide-line border-y border-line bg-white">
            <Link
              href="/products"
              className="px-4 py-3 text-sm font-bold text-navy"
            >
              All products
            </Link>
            <Link
              href="/product-orders/track"
              className="px-4 py-3 text-sm font-bold text-navy"
            >
              Track order
            </Link>
            <Link
              href={
                status === "authenticated" && user
                  ? user.role === "CUSTOMER"
                    ? "/account/product-orders"
                    : "/admin/product-orders"
                  : "/account/login"
              }
              className="px-4 py-3 text-sm font-bold text-navy"
            >
              {status === "authenticated" ? "My orders" : "Sign in"}
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}
