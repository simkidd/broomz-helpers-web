import { api } from '../client';

export const enquiriesApi = {
  create: (body: object) => api.post('/enquiries', body),
  adminList: (params?: Record<string, string | number | boolean | undefined>) => api.get('/admin/enquiries', params),
  adminUpdate: (id: string, body: object) => api.patch(`/admin/enquiries/${id}`, body),
};
