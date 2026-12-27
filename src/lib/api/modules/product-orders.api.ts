import { api } from "../client";
import type {
  AdminProductOrder,
  Paginated,
  ProductOrder,
  ProductOrderCheckoutResponse,
  ProductOrderStatus,
  ShippingOption,
} from "../types";

export interface CreateProductOrderInput {
  contactName: string;
  contactEmail?: string;
  contactPhone: string;
  deliveryAddress: string;
  deliveryCity?: string;
  deliveryState?: string;
  deliveryDate?: string;
  shippingOption?: string;
  paymentMethod?: "PAYSTACK" | "BANK_TRANSFER";
  deliveryNotes?: string;
  customerNotes?: string;
  items: { productId: string; variantId?: string; quantity: number }[];
}

export interface LookupProductOrderInput {
  reference: string;
  contact: string;
}

export interface UpdateProductOrderInput {
  status?: ProductOrderStatus;
  quotedAmountKobo?: number | null;
  adminNotes?: string | null;
}

export const productOrdersApi = {
  shippingOptions: () =>
    api.get<ShippingOption[]>("/product-orders/shipping-options"),
  create: (body: CreateProductOrderInput) =>
    api.post<ProductOrder>("/product-orders", body),
  checkout: (body: CreateProductOrderInput) =>
    api.post<ProductOrderCheckoutResponse>("/product-orders/checkout", body),
  lookup: (body: LookupProductOrderInput) =>
    api.post<ProductOrder>("/product-orders/lookup", body),
  confirmTransfer: (body: LookupProductOrderInput) =>
    api.post<ProductOrder>("/product-orders/confirm-transfer", body),
  myList: (params?: { page?: number; limit?: number; status?: ProductOrderStatus }) =>
    api.get<Paginated<ProductOrder>>("/product-orders/my", params),
  myGet: (reference: string) =>
    api.get<ProductOrder>(`/product-orders/my/${encodeURIComponent(reference)}`),
  adminList: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    status?: ProductOrderStatus;
  }) => api.get<Paginated<AdminProductOrder>>("/admin/product-orders", params),
  adminGet: (id: string) =>
    api.get<AdminProductOrder>(`/admin/product-orders/${id}`),
  adminUpdate: (id: string, body: UpdateProductOrderInput) =>
    api.patch<AdminProductOrder>(`/admin/product-orders/${id}`, body),
};
