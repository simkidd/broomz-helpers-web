import { Suspense, type ReactNode } from "react";
import { StoreHeader } from "@/components/store/store-header";
import { SiteFooter } from "@/components/site/footer";
import { FloatingContact } from "@/components/site/floating-contact";
import { contactFrom } from "@/components/site/contact";
import { serverGetOrNull } from "@/lib/api/server";
import type {
  Category,
  Paginated,
  PublicSettings,
  Service,
} from "@/lib/api/types";
import { isLegacyProductOrderService } from "@/lib/service-catalog";

export const dynamic = "force-dynamic";

export default async function StoreLayout({
  children,
}: {
  children: ReactNode;
}) {
  const [cats, settings, serviceResult] = await Promise.all([
    serverGetOrNull<Category[]>("/service-categories"),
    serverGetOrNull<PublicSettings>("/settings/public"),
    serverGetOrNull<Paginated<Service>>("/services?limit=100"),
  ]);
  const visibleCategoryIds = new Set(
    (serviceResult?.data ?? [])
      .filter((service) => !isLegacyProductOrderService(service))
      .map((service) => service.category.id),
  );
  const categories = (cats ?? [])
    .filter((category) => visibleCategoryIds.has(category.id))
    .map((c) => ({ name: c.name, slug: c.slug }));
  const contact = contactFrom(settings);

  return (
    <>
      <Suspense fallback={<div className="h-[102px] border-b-2 border-line bg-white" />}>
        <StoreHeader />
      </Suspense>
      <main id="main" className="store-pattern min-h-[70dvh] bg-paper/90">
        {children}
      </main>
      <SiteFooter categories={categories} contact={contact} />
      <FloatingContact whatsapp={contact.whatsapp} phone={contact.phones[0]} />
    </>
  );
}
