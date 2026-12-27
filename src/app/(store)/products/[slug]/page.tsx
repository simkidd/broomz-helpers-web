import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, CreditCard, ShieldCheck, Truck } from "lucide-react";
import { Button, ErrorState } from "@/components/ui";
import { ProductImageGallery } from "@/components/site/product-image-gallery";
import { ProductPurchaseActions } from "@/components/product-orders/product-purchase-actions";
import { ServerApiError, serverGet } from "@/lib/api/server";
import type { Product } from "@/lib/api/types";
import { formatKobo } from "@/lib/format";
import { displayProductPrice, isVariantAvailable } from "@/lib/product-helpers";

type Props = { params: Promise<{ slug: string }> };

async function load(slug: string): Promise<Product | "error"> {
  try {
    return await serverGet<Product>(`/products/${encodeURIComponent(slug)}`);
  } catch (e) {
    if (e instanceof ServerApiError && e.status === 404) notFound();
    return "error";
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  try {
    const p = await serverGet<Product>(`/products/${encodeURIComponent(slug)}`);
    return {
      title: `${p.name} — Shop`,
      description: p.description.slice(0, 160),
      openGraph: { images: p.images[0] ? [p.images[0].url] : undefined },
    };
  } catch {
    return { title: "Product — Shop" };
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params;
  const p = await load(slug);
  if (p === "error")
    return (
      <div className="container-x py-20">
        <ErrorState title="We couldn’t load this product" />
      </div>
    );

  const inStock = isVariantAvailable(p);
  const priceInfo = displayProductPrice(p);

  return (
    <div className="container-x py-10 lg:py-14">
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-semibold text-muted">
        <Link href="/products" className="text-navy hover:text-gold-dark hover:underline">
          Shop
        </Link>
        <span>/</span>
        {p.category?.name && (
          <>
            <span>{p.category.name}</span>
            <span>/</span>
          </>
        )}
        <span className="truncate text-navy">{p.name}</span>
      </nav>

      <div className="grid gap-10 border-2 border-line bg-white p-6 brutal-shadow-sm lg:grid-cols-2 lg:p-10">
        <ProductImageGallery key={p.id} images={p.images} productName={p.name} />
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`border border-navy px-2.5 py-0.5 text-xs font-bold uppercase ${
                inStock
                  ? "bg-emerald-100 text-emerald-900"
                  : "bg-zinc-200 text-zinc-700"
              }`}
            >
              {inStock ? "In stock" : "Out of stock"}
            </span>
            {p.category?.name && (
              <span className="border border-navy bg-gold px-2.5 py-0.5 text-xs font-bold text-navy">
                {p.category.name}
              </span>
            )}
            {p.sku && (
              <span className="font-mono text-xs text-muted">SKU: {p.sku}</span>
            )}
          </div>

          <h1 className="mt-4 text-3xl sm:text-4xl">{p.name}</h1>

          <p className="mt-4 font-serif text-3xl font-black text-navy">
            {priceInfo.isStartingFrom && (
              <span className="mr-1.5 font-sans text-sm font-normal text-muted">
                From
              </span>
            )}
            {priceInfo.priceKobo !== null
              ? formatKobo(priceInfo.priceKobo)
              : "Price on request"}
            {priceInfo.priceKobo !== null &&
              (!p.variants || p.variants.length === 0) &&
              p.unit && (
                <span className="ml-1.5 font-sans text-sm font-normal text-muted">
                  / {p.unit}
                </span>
              )}
          </p>

          <p className="mt-5 whitespace-pre-line text-base leading-relaxed text-muted">
            {p.description}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
            <div>
              <dt className="text-muted">Minimum order</dt>
              <dd className="font-semibold text-navy">
                {p.minOrderQuantity} {p.unit ?? "unit"}(s)
              </dd>
            </div>
            <div>
              <dt className="text-muted">Availability</dt>
              <dd className="font-semibold text-navy">
                {!inStock
                  ? "Currently out of stock"
                  : p.madeToOrder
                    ? p.prepDays > 0
                      ? `Prepared fresh · Ready in ${p.prepDays} day${p.prepDays === 1 ? "" : "s"}`
                      : "Prepared fresh to order"
                    : p.variants?.length
                      ? "Available in selected sizes"
                      : `${p.stockQuantity} available`}
              </dd>
            </div>
          </dl>

          <ProductPurchaseActions product={p} />

          <div className="mt-6 grid gap-3 border-t border-line pt-6 text-xs text-muted sm:grid-cols-3">
            <p className="flex items-center gap-2">
              <CreditCard className="size-4 shrink-0 text-navy" aria-hidden />
              Paystack &amp; Bank Transfer
            </p>
            <p className="flex items-center gap-2">
              <Truck className="size-4 shrink-0 text-navy" aria-hidden />
              Scheduled delivery or pickup
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 shrink-0 text-navy" aria-hidden />
              Quality-checked supplies
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button href="/contact" variant="outline" size="sm">
              Need bulk pricing? Contact us
            </Button>
            <Link
              href="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-navy underline hover:text-gold-dark"
            >
              <CheckCircle2 className="size-3.5 text-emerald-700" aria-hidden />
              Continue shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
