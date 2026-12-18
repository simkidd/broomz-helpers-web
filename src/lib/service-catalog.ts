import type { Service } from "@/lib/api/types";

export function isLegacyProductOrderService(
  service: Pick<Service, "kind">,
): boolean {
  return service.kind === "PRODUCT_ORDER";
}
