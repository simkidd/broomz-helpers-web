import { api } from "../client";
import type { Paginated, Service } from "../types";

export const servicesApi = {
  list: (params?: { page?: number; limit?: number; category?: string }) =>
    api.get<Paginated<Service>>("/services", params),
  getBySlug: (slug: string) =>
    api.get<Service>(`/services/${encodeURIComponent(slug)}`),
  adminList: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get<Paginated<Service>>("/admin/services", params),
  adminCreate: (body: object) => api.post<Service>("/admin/services", body),
  adminUpdate: (id: string, body: object) =>
    api.patch<Service>(`/admin/services/${id}`, body),
  adminRemove: (id: string) => api.delete(`/admin/services/${id}`),
};
