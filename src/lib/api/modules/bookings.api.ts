import { api } from "../client";
import type { AdminBooking, Paginated, PublicBooking } from "../types";

export const bookingsApi = {
  create: (body: object) => api.post<PublicBooking>("/bookings", body),
  lookup: (body: object) => api.post<PublicBooking>("/bookings/lookup", body),
  claim: (body: object) => api.post("/bookings/claim", body),
  cancel: (body: object) => api.post<PublicBooking>("/bookings/cancel", body),
  reschedule: (body: object) =>
    api.post<PublicBooking>("/bookings/reschedule", body),
  myList: (params?: { page?: number; limit?: number }) =>
    api.get<Paginated<PublicBooking>>("/bookings/my", params),
  myGet: (reference: string) =>
    api.get<PublicBooking>(`/bookings/my/${encodeURIComponent(reference)}`),
  adminList: (params?: Record<string, string | number | boolean | undefined>) =>
    api.get<Paginated<AdminBooking>>("/admin/bookings", params),
  adminGet: (id: string) => api.get<AdminBooking>(`/admin/bookings/${id}`),
  adminAction: (id: string, path: string, body?: object) =>
    api.post<AdminBooking>(`/admin/bookings/${id}/${path}`, body ?? {}),
  adminAssign: (id: string, staffProfileIds: string[]) =>
    api.post<AdminBooking>(`/admin/bookings/${id}/assign`, { staffProfileIds }),
  adminUnassign: (id: string, staffProfileId: string) =>
    api.post<AdminBooking>(`/admin/bookings/${id}/unassign/${staffProfileId}`),
};
