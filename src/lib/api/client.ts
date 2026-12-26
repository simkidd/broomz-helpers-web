import axios, {
  AxiosError,
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from "axios";
import Cookies from "js-cookie";
import { API_URL } from "@/lib/env";
import type { AuthUser } from "./types";
import { unwrapApiResponse } from "./response";
import { useAuthStore } from "@/stores/auth.store";
import { COOKIE_KEYS } from "@/constants/cookies.constants";
import { clearAuthCookies, setAuthCookies } from "@/lib/cookies";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public details?: { fields?: Record<string, string> },
    public requestId?: string,
  ) {
    super(message);
  }

  get fieldErrors(): Record<string, string> {
    return this.details?.fields ?? {};
  }
}

export interface TokenPayload {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

let refreshPromise: Promise<TokenPayload | null> | null = null;
let timer: ReturnType<typeof setTimeout> | undefined;

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: unknown) => void;
}

let failedQueue: QueuedRequest[] = [];

function processQueue(error: unknown, token: string | null = null) {
  failedQueue.forEach((request) => {
    if (error) request.reject(error);
    else if (token) request.resolve(token);
  });
  failedQueue = [];
}

export function unwrapPayload<T>(payload: T | { data: T }): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

function protectedLoginPath(pathname: string): string | null {
  if (
    pathname.startsWith("/admin") &&
    !pathname.startsWith("/admin/login") &&
    !pathname.startsWith("/admin/forgot-password") &&
    !pathname.startsWith("/admin/reset-password")
  ) {
    return `/admin/login?next=${encodeURIComponent(pathname)}`;
  }
  if (
    pathname === "/account" ||
    ["/account/bookings", "/account/product-orders", "/account/profile"].some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    )
  ) {
    return `/account/login?next=${encodeURIComponent(pathname)}`;
  }
  return null;
}

export function applySession(data: TokenPayload) {
  const payload = unwrapPayload(data);
  useAuthStore.getState().setSession(payload);
  setAuthCookies(payload);
  clearTimeout(timer);
  timer = setTimeout(
    () => void refreshSession(),
    Math.max(30, payload.expiresIn - 60) * 1000,
  );
}

export function applyAnonymous() {
  clearTimeout(timer);
  useAuthStore.getState().setAnonymous();
  clearAuthCookies();
}

export function normalizeAxiosError(
  error: unknown,
  fallback = "Request failed",
): ApiError {
  if (error instanceof ApiError) return error;
  if (error instanceof AxiosError) {
    if (!error.response) {
      return new ApiError(
        0,
        "We could not reach the server. Check your connection and try again.",
      );
    }

    const responseData = error.response.data as
      | {
          data?: unknown;
          message?: string | string[];
          details?: { fields?: Record<string, string> };
          requestId?: string;
        }
      | undefined;
    const data = (
      responseData?.data && typeof responseData.data === "object"
        ? responseData.data
        : responseData
    ) as
      | {
          message?: string | string[];
          details?: { fields?: Record<string, string> };
          requestId?: string;
        }
      | undefined;

    const message = Array.isArray(data?.message)
      ? data.message.join(". ")
      : (data?.message ?? fallback);

    return new ApiError(
      error.response.status,
      message,
      data?.details,
      data?.requestId,
    );
  }
  return new ApiError(0, fallback);
}

function isAuthPage(pathname: string) {
  return (
    pathname.includes("/auth/") ||
    pathname.includes("/login") ||
    pathname.includes("/register") ||
    pathname.includes("/forgot-password") ||
    pathname.includes("/reset-password") ||
    pathname.includes("/verify/")
  );
}

export async function refreshSession(): Promise<TokenPayload | null> {
  if (typeof window === "undefined") return null;

  const refreshToken =
    useAuthStore.getState().refreshToken ||
    Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);

  if (!refreshToken) {
    applyAnonymous();
    return null;
  }

  if (!refreshPromise) {
    refreshPromise = (async () => {
      try {
        const response = await axios.post<
          TokenPayload | { data: TokenPayload }
        >(
          `${API_URL}/auth/refresh`,
          { refreshToken },
          { headers: { "Content-Type": "application/json" } },
        );
        const payload = unwrapPayload(response.data);
        applySession(payload);
        return payload;
      } catch (error) {
        processQueue(error);
        applyAnonymous();
        if (typeof window !== "undefined") {
          const redirectTarget = protectedLoginPath(window.location.pathname);
          if (redirectTarget) window.location.href = redirectTarget;
        }
        return null;
      } finally {
        refreshPromise = null;
      }
    })();
  }

  return refreshPromise;
}

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken =
      useAuthStore.getState().accessToken ||
      (typeof window !== "undefined"
        ? Cookies.get(COOKIE_KEYS.AUTH_TOKEN)
        : undefined);

    if (accessToken) {
      config.headers.set("Authorization", `Bearer ${accessToken}`);
    }
    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => {
    response.data = unwrapApiResponse(response.data);
    return response;
  },
  async (error: AxiosError) => {
    const config = error.config as
      | (AxiosRequestConfig & { _retry?: boolean })
      | undefined;

    if (
      typeof window !== "undefined" &&
      error.response?.status === 401 &&
      config &&
      !config._retry
    ) {
      const pathname = window.location.pathname;
      const url = config.url ?? "";

      if (
        isAuthPage(pathname) ||
        url.includes("/auth/refresh") ||
        url.includes("/auth/login")
      ) {
        throw normalizeAxiosError(error);
      }

      const refreshToken =
        useAuthStore.getState().refreshToken ||
        Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);

      if (!refreshToken) {
        applyAnonymous();
        const redirectTarget = protectedLoginPath(pathname);
        if (redirectTarget) window.location.href = redirectTarget;
        throw normalizeAxiosError(error);
      }

      if (refreshPromise) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            config.headers = config.headers ?? {};
            (config.headers as Record<string, string>).Authorization =
              `Bearer ${token}`;
            return apiClient(config);
          })
          .catch((queueError) => {
            throw normalizeAxiosError(queueError);
          });
      }

      config._retry = true;

      try {
        const fresh = await refreshSession();
        if (!fresh) throw normalizeAxiosError(error);
        config.headers = config.headers ?? {};
        (config.headers as Record<string, string>).Authorization =
          `Bearer ${fresh.accessToken}`;
        processQueue(null, fresh.accessToken);
        return apiClient(config);
      } catch (refreshError) {
        processQueue(refreshError);
        throw normalizeAxiosError(refreshError);
      }
    }

    throw normalizeAxiosError(error);
  },
);

export type Query = Record<
  string,
  string | number | boolean | undefined | null
>;

export const api = {
  get: async <T>(path: string, params?: Query) =>
    (await apiClient.get<T>(path, { params })).data,
  post: async <T>(path: string, body?: unknown) =>
    (await apiClient.post<T>(path, body ?? {})).data,
  patch: async <T>(path: string, body: unknown) =>
    (await apiClient.patch<T>(path, body)).data,
  put: async <T>(path: string, body: unknown) =>
    (await apiClient.put<T>(path, body)).data,
  delete: async <T>(path: string) => (await apiClient.delete<T>(path)).data,
};

export async function uploadImage(
  file: File,
  folder = "general",
): Promise<{ url: string; key: string }> {
  const form = new FormData();
  form.append("file", file);
  try {
    const response = await apiClient.post<{ url: string; key: string }>(
      "/admin/uploads/images",
      form,
      {
        params: { folder },
        headers: { "Content-Type": "multipart/form-data" },
      },
    );
    return response.data;
  } catch (error) {
    throw normalizeAxiosError(error, "Upload failed");
  }
}
