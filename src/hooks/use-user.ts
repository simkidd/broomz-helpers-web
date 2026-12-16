"use client";

import { useEffect } from "react";
import Cookies from "js-cookie";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  authApi,
  type LoginInput,
  type RegisterInput,
} from "@/lib/api/modules/auth.api";
import { useAuthStore } from "@/stores/auth.store";
import { COOKIE_KEYS } from "@/constants/cookies.constants";
import { getUserCookie } from "@/lib/cookies";

export function useCurrentUserQuery() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setUser = useAuthStore((state) => state.setUser);

  return useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const user = await authApi.getMe();
      setUser(user);
      return user;
    },
    enabled: !!accessToken,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}

export function useUser() {
  const store = useAuthStore();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (store.status !== "loading") return;

    const refreshToken = Cookies.get(COOKIE_KEYS.REFRESH_TOKEN);
    const accessToken = Cookies.get(COOKIE_KEYS.AUTH_TOKEN);
    const user = getUserCookie();

    if (!refreshToken) {
      useAuthStore.getState().setAnonymous();
      return;
    }

    useAuthStore.setState({
      refreshToken,
      accessToken,
      user,
      status: "loading",
    });
  }, []);

  const refresh = useQuery({
    queryKey: ["auth", "refresh"],
    queryFn: authApi.refresh,
    enabled: !!store.refreshToken && !store.accessToken,
    retry: false,
  });

  useEffect(() => {
    if (refresh.isSuccess && refresh.data) {
      useAuthStore.setState({
        accessToken: refresh.data.accessToken,
        refreshToken: refresh.data.refreshToken,
        user: null,
        status: 'loading',
      });
    }
  }, [refresh.isSuccess, refresh.data]);

  useEffect(() => {
    if (refresh.isError) {
      useAuthStore.getState().setAnonymous();
    }
  }, [refresh.isError]);

  const currentUser = useCurrentUserQuery();

  useEffect(() => {
    if (currentUser.isError) {
      useAuthStore.getState().setAnonymous();
    }
  }, [currentUser.isError]);

  const loginMutation = useMutation({
    mutationFn: (input: LoginInput) => authApi.login(input),
    onSuccess: () => queryClient.clear(),
  });

  const registerMutation = useMutation({
    mutationFn: (input: RegisterInput) => authApi.register(input),
    onSuccess: () => queryClient.clear(),
  });

  const logoutMutation = useMutation({
    mutationFn: authApi.logout,
    onSuccess: () => queryClient.clear(),
  });

  return {
    user: store.user,
    status: store.status,
    accessToken: store.accessToken,
    isAuthenticated: store.status === "authenticated",
    refresh,
    currentUser,
    login: (email: string, password: string) =>
      loginMutation
        .mutateAsync({ email, password })
        .then((result) => result.user),
    register: (input: RegisterInput) =>
      registerMutation.mutateAsync(input).then((result) => result.user),
    logout: () => logoutMutation.mutateAsync(),
    loginMutation,
    registerMutation,
    logoutMutation,
  };
}
