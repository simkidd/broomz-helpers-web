import {
  apiClient,
  applyAnonymous,
  applySession,
  refreshSession,
  unwrapPayload,
  type TokenPayload,
} from "../client";
import type { AuthUser } from "../types";

export interface LoginInput {
  email: string;
  password: string;
}
export interface RegisterInput {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}

export const authApi = {
  login: async (input: LoginInput) => {
    const response = await apiClient.post<
      TokenPayload | { data: TokenPayload }
    >("/auth/login", input);
    const payload = unwrapPayload(response.data);
    applySession(payload);
    return payload;
  },
  register: async (input: RegisterInput) => {
    const response = await apiClient.post<
      TokenPayload | { data: TokenPayload }
    >("/auth/register", input);
    const payload = unwrapPayload(response.data);
    applySession(payload);
    return payload;
  },
  refresh: refreshSession,
  getMe: async () => {
    const response = await apiClient.get<AuthUser | { data: AuthUser }>(
      "/auth/me",
    );
    return unwrapPayload(response.data);
  },
  updateMe: (input: { firstName: string; lastName: string; phone: string }) =>
    apiClient.patch<AuthUser | { data: AuthUser }>("/auth/me", input)
      .then((response) => unwrapPayload(response.data)),
  changePassword: (input: { currentPassword: string; newPassword: string }) =>
    apiClient.post("/auth/change-password", input),
  logout: async () => {
    try {
      await apiClient.post("/auth/logout", {});
    } finally {
      applyAnonymous();
    }
  },
  forgotPassword: (email: string) =>
    apiClient.post("/auth/forgot-password", { email }),
  resetPassword: (token: string, newPassword: string) =>
    apiClient.post("/auth/reset-password", { token, newPassword }),
};
