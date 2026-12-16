"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { Button, Field, Input } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { authApi } from "@/lib/api/modules/auth.api";
import { useUser } from "@/hooks/use-user";
import {
  emailSchema,
  loginSchema,
  passwordSchema,
  registerSchema,
} from "@/lib/schemas";

const safeNext = (n: string | null, fallback: string) =>
  n && n.startsWith("/") && !n.startsWith("//") ? n : fallback;

export function LoginForm({ audience }: { audience: "customer" | "admin" }) {
  const { login, logout } = useUser();
  const router = useRouter();
  const next = useSearchParams().get("next");
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const base = audience === "admin" ? "/admin" : "/account";

  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          const user = await login(v.email, v.password);
          if (audience === "admin" && user.role === "CUSTOMER") {
            await logout();
            setError(
              "This sign-in is for Broomz staff. Customers can sign in on the customer page.",
            );
            return;
          }
          router.replace(
            safeNext(
              next,
              user.role === "CUSTOMER" ? "/account/bookings" : "/admin",
            ),
          );
        } catch (e) {
          setError((e as ApiError).message);
        }
      })}
    >
      <Field label="Email" error={errors.email?.message}>
        {(p) => (
          <Input
            type="email"
            autoComplete="email"
            {...p}
            {...register("email")}
          />
        )}
      </Field>
      <Field label="Password" error={errors.password?.message}>
        {(p) => (
          <Input
            type="password"
            autoComplete="current-password"
            {...p}
            {...register("password")}
          />
        )}
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <Button
        type="submit"
        variant="gold"
        size="lg"
        className="w-full"
        loading={isSubmitting}
      >
        Sign in
      </Button>
      <div className="flex justify-between text-sm">
        <Link href={`${base}/forgot-password`} className="text-navy underline">
          Forgot password?
        </Link>
        {audience === "customer" && (
          <Link href="/account/register" className="text-navy underline">
            Create an account
          </Link>
        )}
      </div>
    </form>
  );
}

export function RegisterForm() {
  const { register: signUp } = useUser();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: "", email: "", phone: "", password: "" },
  });
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await signUp(v);
          toast.success("Account created");
          router.replace("/account/bookings");
        } catch (e) {
          setError((e as ApiError).message);
        }
      })}
    >
      <Field label="Full name" error={errors.fullName?.message}>
        {(p) => <Input autoComplete="name" {...p} {...register("fullName")} />}
      </Field>
      <Field label="Email" error={errors.email?.message}>
        {(p) => (
          <Input
            type="email"
            autoComplete="email"
            {...p}
            {...register("email")}
          />
        )}
      </Field>
      <Field label="Phone" error={errors.phone?.message}>
        {(p) => (
          <Input type="tel" autoComplete="tel" {...p} {...register("phone")} />
        )}
      </Field>
      <Field
        label="Password"
        help="At least 8 characters, with a letter and a number."
        error={errors.password?.message}
      >
        {(p) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...p}
            {...register("password")}
          />
        )}
      </Field>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      <Button
        type="submit"
        variant="gold"
        size="lg"
        className="w-full"
        loading={isSubmitting}
      >
        Create account
      </Button>
      <p className="text-sm text-muted">
        An account is optional — you can always book as a guest.{" "}
        <Link href="/account/login" className="text-navy underline">
          Already registered? Sign in
        </Link>
      </p>
    </form>
  );
}

export function ForgotPasswordForm({
  audience,
}: {
  audience: "customer" | "admin";
}) {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(z.object({ email: emailSchema })),
    defaultValues: { email: "" },
  });
  if (sent)
    return (
      <p
        role="status"
        className="border border-emerald-200 bg-emerald-50 p-4 text-sm"
      >
        If an account exists for that email, a reset link is on its way. Check
        your inbox.
      </p>
    );
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (v) => {
        try {
          await authApi.forgotPassword(v.email);
          setSent(true);
        } catch (e) {
          toast.error((e as ApiError).message);
        }
      })}
    >
      <Field label="Email" error={errors.email?.message}>
        {(p) => (
          <Input
            type="email"
            autoComplete="email"
            {...p}
            {...register("email")}
          />
        )}
      </Field>
      <Button
        type="submit"
        variant="gold"
        className="w-full"
        loading={isSubmitting}
      >
        Email me a reset link
      </Button>
      <Link
        href={audience === "admin" ? "/admin/login" : "/account/login"}
        className="block text-sm text-navy underline"
      >
        Back to sign in
      </Link>
    </form>
  );
}

export function ResetPasswordForm({
  audience,
}: {
  audience: "customer" | "admin";
}) {
  const token = useSearchParams().get("token") ?? "";
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(z.object({ newPassword: passwordSchema })),
    defaultValues: { newPassword: "" },
  });
  if (!token)
    return (
      <p role="alert" className="text-red-700">
        This reset link is missing its token. Please request a new one.
      </p>
    );
  return (
    <form
      noValidate
      className="space-y-5"
      onSubmit={handleSubmit(async (v) => {
        try {
          await authApi.resetPassword(token, v.newPassword);
          toast.success("Password updated. Please sign in.");
          router.replace(
            audience === "admin" ? "/admin/login" : "/account/login",
          );
        } catch (e) {
          toast.error((e as ApiError).message);
        }
      })}
    >
      <Field
        label="New password"
        help="At least 8 characters, with a letter and a number."
        error={errors.newPassword?.message}
      >
        {(p) => (
          <Input
            type="password"
            autoComplete="new-password"
            {...p}
            {...register("newPassword")}
          />
        )}
      </Field>
      <Button
        type="submit"
        variant="gold"
        className="w-full"
        loading={isSubmitting}
      >
        Set new password
      </Button>
    </form>
  );
}
