import { api } from '../client';

export const paymentsApi = {
  verify: (paystackReference: string) => api.get(`/payments/verify/${encodeURIComponent(paystackReference)}`),
  initialize: (body: object) => api.post<{ authorizationUrl: string }>('/payments/initialize', body),
  providerStatus: () => api.get<{ configured: boolean; mode: string }>('/admin/payments/provider-status'),
  refund: (id: string, body: object) => api.post(`/admin/payments/${id}/refunds`, body),
};
