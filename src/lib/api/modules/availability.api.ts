import { api } from '../client';

export const availabilityApi = {
  openDays: (params: { serviceSlug: string; month: string }) => api.get('/availability/days', params),
  slots: (params: { serviceSlug: string; date: string }) => api.get('/availability/slots', params),
  calendar: (params: Record<string, string | number | boolean | undefined>) => api.get('/admin/scheduling/calendar', params),
  availableStaff: (bookingId: string) => api.get(`/admin/scheduling/bookings/${bookingId}/available-staff`),
  businessHoursGet: (path: string) => api.get(path),
  businessHoursUpdate: (path: string, body: object) => api.put(path, body),
};
