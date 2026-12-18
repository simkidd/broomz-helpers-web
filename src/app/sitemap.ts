import type { MetadataRoute } from "next";
import { serverGetOrNull } from "@/lib/api/server";
import type { Paginated, Product, Service } from "@/lib/api/types";
import { SITE_URL } from "@/lib/env";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [services, products] = await Promise.all([
    serverGetOrNull<Paginated<Service>>("/services?limit=100", 3600),
    serverGetOrNull<Paginated<Product>>("/products?limit=100", 3600),
  ]);
  const now = new Date();
  const fixed = [
    ["", 1],
    ["/about", 0.7],
    ["/services", 0.9],
    ["/booking", 0.9],
    ["/contact", 0.7],
    ["/products", 0.6],
  ] as const;
  return [
    ...fixed.map(([p, priority]) => ({
      url: `${SITE_URL}${p}`,
      lastModified: now,
      priority,
    })),
    ...(services?.data ?? []).map((s) => ({
      url: `${SITE_URL}/services/${s.slug}`,
      lastModified: now,
      priority: 0.8,
    })),
    ...(products?.data ?? []).map((p) => ({
      url: `${SITE_URL}/products/${p.slug}`,
      lastModified: now,
      priority: 0.5,
    })),
  ];
}
