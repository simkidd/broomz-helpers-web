import { api } from "../client";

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
  categories: () => api.get("/admin/service-categories"),
  staffList: (params?: { page?: number; limit?: number; search?: string }) =>
    api.get("/admin/staff", params),
  staffCreate: (body: object) => api.post("/admin/staff", body),
  staffUpdate: (id: string, body: object) =>
    api.patch(`/admin/staff/${id}`, body),
  staffSchedule: (id: string, params: { from: string }) =>
    api.get(`/admin/staff/${id}/schedule`, params),
  settingsGet: () => api.get("/admin/settings"),
  settingsUpdate: (body: object) => api.patch("/admin/settings", body),
  blockedDates: (
    params?: Record<string, string | number | boolean | undefined>,
  ) => api.get("/admin/availability/blocked-dates", params),
  blockDate: (body: object) =>
    api.post("/admin/availability/blocked-dates", body),
  unblockDate: (id: string) =>
    api.delete(`/admin/availability/blocked-dates/${id}`),
};
