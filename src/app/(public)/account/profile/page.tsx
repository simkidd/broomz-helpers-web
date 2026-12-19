"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { CustomerAccountNav } from "@/components/account/customer-account-nav";
import { RequireAuth } from "@/components/require-auth";
import { Button, ErrorState, Field, Input, Skeleton } from "@/components/ui";
import { useCurrentUserQuery } from "@/hooks/use-user";
import { ApiError, applyAnonymous } from "@/lib/api/client";
import { authApi } from "@/lib/api/modules/auth.api";
import { useAuthStore } from "@/stores/auth.store";

const profileSchema = z.object({
  firstName: z.string().trim().min(1, "Enter your first name").max(80),
  lastName: z.string().trim().min(1, "Enter your last name").max(80),
  phone: z.string().trim().min(7, "Enter a valid phone number").max(20),
});

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z
      .string()
      .regex(
        /^(?=.*[A-Za-z])(?=.*\d).{8,128}$/,
        "Use at least 8 characters, including a letter and a number",
      ),
    confirmPassword: z.string().min(1, "Confirm your new password"),
  })
  .refine((value) => value.newPassword === value.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

function ProfileSettings() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const userQuery = useCurrentUserQuery();
  const profileForm = useForm<z.infer<typeof profileSchema>>({
    resolver: zodResolver(profileSchema),
    defaultValues: { firstName: "", lastName: "", phone: "" },
  });
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
  });

  useEffect(() => {
    if (!userQuery.data) return;
    profileForm.reset({
      firstName: userQuery.data.firstName,
      lastName: userQuery.data.lastName,
      phone: userQuery.data.phone ?? "",
    });
  }, [profileForm, userQuery.data]);

  const updateProfile = useMutation({
    mutationFn: authApi.updateMe,
    onSuccess: (user) => {
      useAuthStore.getState().setUser(user);
      queryClient.setQueryData(["auth", "me"], user);
      toast.success("Your profile has been updated");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
  const changePassword = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      toast.success("Password changed. Sign in again with your new password.");
      applyAnonymous();
      queryClient.clear();
      router.replace("/account/login");
    },
    onError: (error: ApiError) => toast.error(error.message),
  });

  return (
    <div className="container-x py-10 lg:py-14">
      <CustomerAccountNav />
      <header className="mb-8">
        <p className="eyebrow">Your account</p>
        <h1 className="mt-1 text-4xl">Profile and security</h1>
        <p className="mt-2 text-muted">
          Keep your contact details current and protect your account.
        </p>
      </header>

      {userQuery.isLoading ? (
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-80" />
          <Skeleton className="h-80" />
        </div>
      ) : userQuery.isError ? (
        <ErrorState
          title="Couldn’t load your profile"
          message={(userQuery.error as ApiError).message}
          onRetry={() => void userQuery.refetch()}
        />
      ) : (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <form
            noValidate
            onSubmit={profileForm.handleSubmit((values) => updateProfile.mutate(values))}
            className="space-y-5 border-2 border-line bg-white p-5 sm:p-7"
          >
            <div>
              <h2 className="text-2xl">Personal details</h2>
              <p className="mt-1 text-sm text-muted">
                Your email is used to sign in and cannot be changed here.
              </p>
            </div>
            <Field label="Email address">
              {(props) => <Input {...props} value={userQuery.data?.email ?? ""} readOnly />}
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="First name" required error={profileForm.formState.errors.firstName?.message}>
                {(props) => <Input {...props} {...profileForm.register("firstName")} autoComplete="given-name" />}
              </Field>
              <Field label="Last name" required error={profileForm.formState.errors.lastName?.message}>
                {(props) => <Input {...props} {...profileForm.register("lastName")} autoComplete="family-name" />}
              </Field>
            </div>
            <Field label="Phone number" required error={profileForm.formState.errors.phone?.message}>
              {(props) => <Input {...props} {...profileForm.register("phone")} type="tel" autoComplete="tel" />}
            </Field>
            <Button type="submit" variant="gold" loading={updateProfile.isPending}>
              Save details
            </Button>
          </form>

          <form
            noValidate
            onSubmit={passwordForm.handleSubmit(({ currentPassword, newPassword }) =>
              changePassword.mutate({ currentPassword, newPassword }),
            )}
            className="space-y-5 border-2 border-line bg-white p-5 sm:p-7"
          >
            <div>
              <h2 className="text-2xl">Change password</h2>
              <p className="mt-1 text-sm text-muted">
                You’ll be asked to sign in again after changing it.
              </p>
            </div>
            <Field label="Current password" required error={passwordForm.formState.errors.currentPassword?.message}>
              {(props) => <Input {...props} {...passwordForm.register("currentPassword")} type="password" autoComplete="current-password" />}
            </Field>
            <Field label="New password" required error={passwordForm.formState.errors.newPassword?.message}>
              {(props) => <Input {...props} {...passwordForm.register("newPassword")} type="password" autoComplete="new-password" />}
            </Field>
            <Field label="Confirm new password" required error={passwordForm.formState.errors.confirmPassword?.message}>
              {(props) => <Input {...props} {...passwordForm.register("confirmPassword")} type="password" autoComplete="new-password" />}
            </Field>
            <Button type="submit" variant="outline" loading={changePassword.isPending}>
              Update password
            </Button>
          </form>
        </div>
      )}
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["CUSTOMER"]} loginPath="/account/login">
      <ProfileSettings />
    </RequireAuth>
  );
}
