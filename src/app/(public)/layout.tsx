import type { ReactNode } from "react";
import { SiteHeader } from "@/components/site/header";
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

// Rendered per request so a temporarily unreachable API is never baked into cached HTML.
// Individual API responses are still cached for 60–300s via fetch revalidation.
export const dynamic = "force-dynamic";

export default async function PublicLayout({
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
      <SiteHeader categories={categories} phone={contact.phones[0]} />
      <main id="main" className="min-h-[70dvh]">
        {children}
      </main>
      <SiteFooter categories={categories} contact={contact} />
      <FloatingContact whatsapp={contact.whatsapp} phone={contact.phones[0]} />
    </>
  );
}
