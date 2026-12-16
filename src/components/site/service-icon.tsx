import {
  Bug,
  Package,
  Palette,
  Route,
  SprayCan,
  Trash2,
  Truck,
  Footprints,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const BY_KIND: Record<string, LucideIcon> = {
  JANITORIAL: SprayCan,
  WASTE_MANAGEMENT: Trash2,
  FUMIGATION: Bug,
  PRODUCT_ORDER: Package,
  DESIGN: Palette,
  MOVING: Truck,
  ERRAND: Footprints,
  LOGISTICS: Route,
};
const BY_SLUG: Record<string, LucideIcon> = {
  "janitorial-services": SprayCan,
  "waste-management": Trash2,
  fumigation: Bug,
  "cleaning-product": Package,
  "interior-and-exterior-design": Palette,
  "moving-services": Truck,
  "errand-running": Footprints,
  logistics: Route,
};

export function ServiceIcon({
  slug,
  kind,
  className,
}: {
  slug?: string;
  kind?: string;
  className?: string;
}) {
  const Icon = (slug && BY_SLUG[slug]) || (kind && BY_KIND[kind]) || Sparkles;
  return <Icon className={className} aria-hidden />;
}
