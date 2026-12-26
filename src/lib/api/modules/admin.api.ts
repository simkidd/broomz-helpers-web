import { api } from "../client";
import type { Category, PortfolioItem, Role, Testimonial } from "../types";

export const adminApi = {
  dashboard: (params?: { days?: number }) =>
    api.get("/admin/dashboard/stats", params),
  customers: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get("/admin/customers", params),
  customerGet: (id: string) => api.get(`/admin/customers/${id}`),
  customerUpdate: (id: string, body: object) =>
    api.patch(`/admin/customers/${id}`, body),
  payments: (params?: Record<string, string | number | boolean | undefined>) =>
    api.get("/admin/payments", params),
  categories: () => api.get<Category[]>("/admin/service-categories"),
  categoryCreate: (body: object) =>
    api.post<Category>("/admin/service-categories", body),
  categoryUpdate: (id: string, body: object) =>
    api.patch<Category>(`/admin/service-categories/${id}`, body),
  categoryRemove: (id: string) => api.delete(`/admin/service-categories/${id}`),
  staffList: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get("/admin/staff", params),
  staffCreate: (body: object) => api.post("/admin/staff", body),
  staffUpdate: (id: string, body: object) =>
    api.patch(`/admin/staff/${id}`, body),
  staffSchedule: (id: string, params: { from: string }) =>
    api.get(`/admin/staff/${id}/schedule`, params),
  usersList: (params?: {
    page?: number;
    limit?: number;
    search?: string;
    role?: Role;
  }) => api.get("/admin/users", params),
  userCreate: (body: object) => api.post("/admin/users", body),
  userUpdate: (id: string, body: object) =>
    api.patch(`/admin/users/${id}`, body),
  userResetPassword: (id: string, newPassword: string) =>
    api.post(`/admin/users/${id}/reset-password`, { newPassword }),
  settingsGet: () => api.get("/admin/settings"),
  settingsUpdate: (body: object) => api.patch("/admin/settings", body),
  blockedDates: (
    params?: Record<string, string | number | boolean | undefined>,
  ) => api.get("/admin/availability/blocked-dates", params),
  blockDate: (body: object) =>
    api.post("/admin/availability/blocked-dates", body),
  unblockDate: (id: string) =>
    api.delete(`/admin/availability/blocked-dates/${id}`),
  portfolioList: () => api.get<PortfolioItem[]>("/admin/portfolio"),
  portfolioCreate: (body: object) =>
    api.post<PortfolioItem>("/admin/portfolio", body),
  portfolioUpdate: (id: string, body: object) =>
    api.patch<PortfolioItem>(`/admin/portfolio/${id}`, body),
  portfolioRemove: (id: string) => api.delete(`/admin/portfolio/${id}`),
  testimonialsList: () => api.get<Testimonial[]>("/admin/testimonials"),
  testimonialCreate: (body: object) =>
    api.post<Testimonial>("/admin/testimonials", body),
  testimonialUpdate: (id: string, body: object) =>
    api.patch<Testimonial>(`/admin/testimonials/${id}`, body),
  testimonialRemove: (id: string) => api.delete(`/admin/testimonials/${id}`),
};
