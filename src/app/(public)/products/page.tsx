import type { Metadata } from "next";
import Link from "next/link";
import { Package } from "lucide-react";
import { Button, EmptyState, ErrorState, Photo } from "@/components/ui";
import { serverGet } from "@/lib/api/server";
import type { Paginated, Product } from "@/lib/api/types";
import { formatKobo } from "@/lib/format";

export const metadata: Metadata = {
  title: "Cleaning Products",
  description:
    "Browse Broomz Helpers cleaning products and place an order request.",
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; page?: string }>;
}) {
  const { search, page } = await searchParams;
  const qs = new URLSearchParams({
    limit: "12",
    page: page ?? "1",
    ...(search ? { search } : {}),
  });
  let res: Paginated<Product> | null = null;
  try {
    res = await serverGet<Paginated<Product>>(`/products?${qs}`, 30);
  } catch {
    /* error state below */
  }

  return (
    <>
      <section className="border-b-2 border-line bg-gold">
        <div className="container-x grid gap-8 py-12 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-8">
            <p className="text-sm font-black">Product order requests</p>
            <h1 className="mt-4 text-6xl leading-[0.86] sm:text-7xl">
              Cleaning products.
            </h1>
          </div>
          <p className="max-w-md text-lg lg:col-span-4 lg:self-end">
            Choose products and send an order request. Availability and final
            price are confirmed with you.
          </p>
        </div>
      </section>
      <div className="container-x py-10 lg:py-14">
        <p className="mb-6 text-sm">
          Already sent a product request?{" "}
          <Link
            href="/product-orders/track"
            className="font-semibold text-gold-dark underline"
          >
            Track its status
          </Link>
        </p>
        <form
          role="search"
          className="flex max-w-xl gap-3 border-b-2 border-line pb-6"
        >
          <label htmlFor="q" className="sr-only">
            Search products
          </label>
          <input
            id="q"
            name="search"
            defaultValue={search}
            placeholder="Search products"
            className="h-12 min-w-0 flex-1 border-2 border-line bg-white px-4 text-base"
          />
          <Button type="submit" variant="primary">
            Search
          </Button>
        </form>
        {!res ? (
          <div className="mt-10">
            <ErrorState
              title="We couldn’t load products"
              message="Please refresh the page."
            />
          </div>
        ) : res.data.length === 0 ? (
          <div className="mt-10">
            <EmptyState
              title={
                search
                  ? "No products match your search"
                  : "No products are listed yet"
              }
              message="Check back soon, or contact us for what you need."
              action={
                <Button href="/contact" variant="outline">
                  Contact us
                </Button>
              }
            />
          </div>
        ) : (
          <>
            <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
              {res.data.map((p) => (
                <li key={p.id}>
                  <Link href={`/products/${p.slug}`} className="group block">
                    <Photo
                      src={p.images[0]?.url}
                      alt={p.images[0]?.altText ?? p.name}
                      className="aspect-square w-full"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                      icon={<Package className="size-12" strokeWidth={1.2} />}
                    />
                    <h2 className="mt-3 text-lg group-hover:text-gold-dark">
                      {p.name}
                    </h2>
                    <p className="text-sm text-muted">
                      {p.priceKobo !== null
                        ? `${formatKobo(p.priceKobo)}${p.unit ? ` / ${p.unit}` : ""}`
                        : "Price on request"}
                    </p>
                    {!p.inStock && (
                      <p className="text-sm font-medium text-red-700">
                        Out of stock
                      </p>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
            {res.meta.totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-10 flex items-center justify-between text-sm"
              >
                {res.meta.hasPrev ? (
                  <Link
                    className="font-semibold text-navy"
                    href={`/products?${new URLSearchParams({ ...(search ? { search } : {}), page: String(res.meta.page - 1) })}`}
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
                    className="font-semibold text-navy"
                    href={`/products?${new URLSearchParams({ ...(search ? { search } : {}), page: String(res.meta.page + 1) })}`}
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
