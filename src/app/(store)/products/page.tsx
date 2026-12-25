import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Package, ShoppingBag, SlidersHorizontal, Truck, X } from "lucide-react";
import { Button, EmptyState, ErrorState, Photo } from "@/components/ui";
import { ProductPurchaseActions } from "@/components/product-orders/product-purchase-actions";
import { serverGet } from "@/lib/api/server";
import type { Paginated, Product } from "@/lib/api/types";
import { cn, formatKobo } from "@/lib/format";

export const metadata: Metadata = {
  title: "Shop — Broomz Store",
  description:
    "Shop cleaning products and supplies from Broomz Helpers. Add to cart, choose shipping, and pay online.",
};

type SortKey = "featured" | "price_asc" | "price_desc" | "name_asc";

function sortParams(sort?: string): { sortBy?: string; sortOrder?: string } {
  if (sort === "price_asc") return { sortBy: "priceKobo", sortOrder: "asc" };
  if (sort === "price_desc") return { sortBy: "priceKobo", sortOrder: "desc" };
  if (sort === "name_asc") return { sortBy: "name", sortOrder: "asc" };
  return {};
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{
    search?: string;
    page?: string;
    inStock?: string;
    sort?: SortKey;
  }>;
}) {
  const { search, page, inStock, sort } = await searchParams;
  const qs = new URLSearchParams({
    limit: "12",
    page: page ?? "1",
    ...(search ? { search } : {}),
    ...(inStock === "true" ? { inStock: "true" } : {}),
    ...sortParams(sort),
  });
  let res: Paginated<Product> | null = null;
  try {
    res = await serverGet<Paginated<Product>>(`/products?${qs}`, 30);
  } catch {
    /* error state below */
  }

  const buildPageHref = (nextPage: number) =>
    `/products?${new URLSearchParams({
      ...(search ? { search } : {}),
      ...(inStock === "true" ? { inStock: "true" } : {}),
      ...(sort ? { sort } : {}),
      page: String(nextPage),
    })}`;

  const clearSearchHref = `/products?${new URLSearchParams({
    ...(inStock === "true" ? { inStock: "true" } : {}),
    ...(sort && sort !== "featured" ? { sort } : {}),
  })}`;

  return (
    <>
      <section className="border-b-2 border-line bg-navy text-white">
        <div className="container-x grid gap-8 py-10 lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-8">
            <p className="inline-flex items-center gap-2 border border-gold bg-gold/15 px-3 py-1 text-xs font-black uppercase tracking-wider text-gold">
              <ShoppingBag className="size-3.5" aria-hidden /> Broomz Helpers Store
            </p>
            <h1 className="mt-4 text-5xl leading-[0.9] text-white sm:text-6xl">
              Shop cleaning essentials.
            </h1>
          </div>
          <div className="flex flex-col justify-end gap-4 lg:col-span-4">
            <p className="text-sm leading-relaxed text-white/80">
              Pro-grade disinfectants, detergents, and facility supplies. Pay via
              Paystack or direct bank transfer with flexible shipping.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button href="/cart" variant="gold" size="sm">
                View cart <ArrowRight className="size-4" />
              </Button>
              <Button href="/product-orders/track" variant="light" size="sm">
                <Truck className="size-4" /> Track order
              </Button>
            </div>
          </div>
        </div>
      </section>

      <div className="container-x py-8 lg:py-12">
        <div className="flex flex-wrap items-center justify-between gap-4 border-2 border-line bg-white p-4 brutal-shadow-sm">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1.5 font-bold text-navy">
              <SlidersHorizontal className="size-4" aria-hidden />
              Filter &amp; sort
            </span>
            {res && (
              <span className="text-muted">
                · {res.data.length} of {res.meta.total}{" "}
                {res.meta.total === 1 ? "product" : "products"}
              </span>
            )}
            {search && (
              <Link
                href={clearSearchHref}
                className="inline-flex items-center gap-1.5 border border-navy bg-gold/25 px-2.5 py-1 text-xs font-bold text-navy hover:bg-gold/40"
              >
                Search: “{search}”
                <X className="size-3.5" aria-hidden />
              </Link>
            )}
          </div>

          <form method="GET" action="/products" className="flex flex-wrap items-center gap-2.5">
            {search && <input type="hidden" name="search" value={search} />}
            <select
              name="inStock"
              aria-label="Stock availability"
              defaultValue={inStock === "true" ? "true" : ""}
              className="h-10 border-2 border-line bg-paper px-3 text-xs font-bold text-navy"
            >
              <option value="">All availability</option>
              <option value="true">In stock only</option>
            </select>
            <select
              name="sort"
              aria-label="Sort products"
              defaultValue={sort ?? "featured"}
              className="h-10 border-2 border-line bg-paper px-3 text-xs font-bold text-navy"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price_asc">Price: Low to high</option>
              <option value="price_desc">Price: High to low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
            <Button type="submit" variant="primary" size="sm" className="h-10">
              Apply
            </Button>
            {(search || inStock === "true" || (sort && sort !== "featured")) && (
              <Link
                href="/products"
                className="px-2 text-xs font-semibold text-navy underline hover:text-gold-dark"
              >
                Reset
              </Link>
            )}
          </form>
        </div>

        {!res ? (
          <div className="mt-10">
            <ErrorState
              title="We couldn’t load the store"
              message="Please refresh the page."
            />
          </div>
        ) : res.data.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title={
                search
                  ? `No products match “${search}”`
                  : "No products are listed yet"
              }
              message="Try clearing your filters or contact us for bulk orders."
              action={
                <Button href="/products" variant="outline">
                  View all products
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {res.data.map((p) => {
                const inStockNow = p.stockQuantity >= p.minOrderQuantity;
                return (
                  <li
                    key={p.id}
                    className="flex flex-col border-2 border-line bg-white brutal-shadow-sm transition-transform hover:-translate-y-0.5"
                  >
                    <Link
                      href={`/products/${p.slug}`}
                      className="group relative block border-b-2 border-line bg-paper"
                    >
                      <Photo
                        src={p.images[0]?.url}
                        alt={p.images[0]?.altText ?? p.name}
                        className={cn(
                          "aspect-square w-full border-0 transition-opacity",
                          !inStockNow && "grayscale opacity-60",
                        )}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                        icon={<Package className="size-12" strokeWidth={1.2} />}
                      />
                      <span
                        className={`absolute left-3 top-3 border border-navy px-2 py-0.5 text-[11px] font-bold uppercase ${
                          inStockNow
                            ? "bg-emerald-100 text-emerald-900"
                            : "bg-zinc-200 text-zinc-700"
                        }`}
                      >
                        {inStockNow ? "In stock" : "Out of stock"}
                      </span>
                      {p.category?.name && (
                        <span className="absolute right-3 top-3 border border-navy bg-gold px-2 py-0.5 text-[11px] font-bold text-navy">
                          {p.category.name}
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col p-4">
                      <Link
                        href={`/products/${p.slug}`}
                        className="group block flex-1"
                      >
                        <h2 className="text-lg leading-snug group-hover:text-gold-dark">
                          {p.name}
                        </h2>
                        {p.description && (
                          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">
                            {p.description}
                          </p>
                        )}
                      </Link>
                      <div className="mt-4 border-t border-line/20 pt-3">
                        <p className="font-serif text-xl font-black text-navy">
                          {p.priceKobo !== null
                            ? formatKobo(p.priceKobo)
                            : "Price on request"}
                          {p.priceKobo !== null && p.unit && (
                            <span className="ml-1 font-sans text-xs font-normal text-muted">
                              / {p.unit}
                            </span>
                          )}
                        </p>
                        {inStockNow ? (
                          <ProductPurchaseActions product={p} compact />
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled
                            className="mt-3 w-full opacity-50"
                          >
                            Out of stock
                          </Button>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
            {res.meta.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 flex items-center justify-between border-t-2 border-line pt-6 text-sm"
              >
                {res.meta.hasPrev ? (
                  <Link
                    className="font-semibold text-navy hover:text-gold-dark"
                    href={buildPageHref(res.meta.page - 1)}
                  >
                    ← Previous
                  </Link>
                ) : (
                  <span />
                )}
                <span className="text-muted">
                  Page {res.meta.page} of {res.meta.totalPages}
                </span>
                {res.meta.hasNext ? (
                  <Link
                    className="font-semibold text-navy hover:text-gold-dark"
                    href={buildPageHref(res.meta.page + 1)}
                  >
                    Next →
                  </Link>
                ) : (
                  <span />
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </>
  );
}
