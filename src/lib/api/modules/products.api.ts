import { api } from "../client";
import type { Paginated, Product } from "../types";

export const productsApi = {
  list: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<Paginated<Product>>("/products", params),
  getBySlug: (slug: string) =>
    api.get<Product>(`/products/${encodeURIComponent(slug)}`),
  adminList: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<Paginated<Product>>("/admin/products", params),
  adminCreate: (body: object) => api.post<Product>("/admin/products", body),
  adminUpdate: (id: string, body: object) =>
    api.patch<Product>(`/admin/products/${id}`, body),
  adminRemove: (id: string) => api.delete(`/admin/products/${id}`),
  adminAddImage: (id: string, url: string) =>
    api.post<Product["images"][number]>(`/admin/products/${id}/images`, {
      url,
    }),
  adminRemoveImage: (productId: string, imageId: string) =>
    api.delete(`/admin/products/${productId}/images/${imageId}`),
};
