import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Package } from "lucide-react";
import { Button, ErrorState, Photo } from "@/components/ui";
import { ServerApiError, serverGet } from "@/lib/api/server";
import type { Product } from "@/lib/api/types";
import { formatKobo } from "@/lib/format";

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
      title: p.name,
      description: p.description.slice(0, 160),
      openGraph: { images: p.images[0] ? [p.images[0].url] : undefined },
    };
  } catch {
    return { title: "Product" };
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
  return (
    <div className="container-x grid gap-10 py-14 lg:grid-cols-2 lg:py-20">
      <div className="space-y-3">
        <Photo
          src={p.images[0]?.url}
          alt={p.images[0]?.altText ?? p.name}
          className="aspect-square w-full"
          icon={<Package className="size-20" strokeWidth={1} />}
        />
        {p.images.length > 1 && (
          <ul className="grid grid-cols-4 gap-3">
            {p.images.slice(1, 5).map((im) => (
              <li key={im.id}>
                <Photo
                  src={im.url}
                  alt={im.altText ?? p.name}
                  className="aspect-square w-full"
                />
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <p className="eyebrow">Cleaning product</p>
        <h1 className="mt-2 text-4xl">{p.name}</h1>
        <p className="mt-4 font-serif text-3xl text-navy">
          {p.priceKobo !== null
            ? `${formatKobo(p.priceKobo)}${p.unit ? ` / ${p.unit}` : ""}`
            : "Price on request"}
        </p>
        <p className="mt-6 whitespace-pre-line text-lg leading-relaxed text-muted">
          {p.description}
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-line py-4 text-sm">
          <div>
            <dt className="text-muted">Availability</dt>
            <dd
              className={
                p.inStock
                  ? "font-medium text-emerald-700"
                  : "font-medium text-red-700"
              }
            >
              {p.inStock ? "In stock" : "Out of stock"}
            </dd>
          </div>
          <div>
            <dt className="text-muted">Minimum order</dt>
            <dd className="font-medium text-navy">{p.minOrderQuantity}</dd>
          </div>
        </dl>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button
            href={`/booking?service=cleaning-product&product=${p.slug}`}
            variant="gold"
            size="lg"
            disabled={!p.inStock}
          >
            Add to order request
          </Button>
          <Button
            href="/contact?category=cleaning-product"
            variant="outline"
            size="lg"
          >
            Ask a question
          </Button>
        </div>
      </div>
    </div>
  );
}
