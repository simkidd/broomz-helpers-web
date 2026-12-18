"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { CheckCircle2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button, Field, Input, Select, Textarea } from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { enquiriesApi } from "@/lib/api/modules/enquiries.api";
import { enquirySchema, type EnquiryInput } from "@/lib/schemas";

export function EnquiryForm({
  categories,
  defaultCategorySlug,
}: {
  categories: { id: string; name: string; slug: string }[];
  defaultCategorySlug?: string;
}) {
  const defaultCat =
    categories.find((c) => c.slug === defaultCategorySlug)?.id ?? "";
  const {
    register,
    handleSubmit,
    formState: { errors },
    setError,
    reset,
  } = useForm<EnquiryInput>({
    resolver: zodResolver(enquirySchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      categoryId: defaultCat,
      message: "",
    },
  });
  const send = useMutation({
    mutationFn: (v: EnquiryInput) =>
      enquiriesApi.create({
        name: v.name,
        phone: v.phone,
        ...(v.email ? { email: v.email } : {}),
        ...(v.categoryId ? { categoryId: v.categoryId } : {}),
        message: v.message,
      }),
    onSuccess: () => {
      toast.success("Enquiry sent. We will be in touch shortly.");
    },
    onError: (e: ApiError) => {
      for (const [k, m] of Object.entries(e.fieldErrors))
        setError(k as keyof EnquiryInput, { message: m });
      toast.error(e.message);
    },
  });

  if (send.isSuccess) {
    return (
      <div
        role="status"
        className="border border-emerald-200 bg-emerald-50 p-8 text-center"
      >
        <CheckCircle2
          className="mx-auto size-10 text-emerald-700"
          aria-hidden
        />
        <h3 className="mt-3 text-2xl">Thank you — we have your enquiry.</h3>
        <p className="mt-2 text-muted">
          Our team will contact you as soon as possible.
        </p>
        <Button
          variant="outline"
          className="mt-5"
          onClick={() => {
            send.reset();
            reset();
          }}
        >
          Send another
        </Button>
      </div>
    );
  }
  return (
    <form
      onSubmit={handleSubmit((v) => send.mutate(v))}
      noValidate
      className="grid gap-5 sm:grid-cols-2"
    >
      <Field label="Your name" required error={errors.name?.message}>
        {(p) => <Input autoComplete="name" {...p} {...register("name")} />}
      </Field>
      <Field label="Phone number" required error={errors.phone?.message}>
        {(p) => (
          <Input
            type="tel"
            autoComplete="tel"
            inputMode="tel"
            {...p}
            {...register("phone")}
          />
        )}
      </Field>
      <Field label="Email (optional)" error={errors.email?.message}>
        {(p) => (
          <Input
            type="email"
            autoComplete="email"
            {...p}
            {...register("email")}
          />
        )}
      </Field>
      <Field label="What is your enquiry about?">
        {(p) => (
          <Select {...p} {...register("categoryId")}>
            <option value="">General enquiry</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </Select>
        )}
      </Field>
      <Field
        label="Message"
        required
        error={errors.message?.message}
        className="sm:col-span-2"
      >
        {(p) => <Textarea rows={5} {...p} {...register("message")} />}
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" variant="gold" size="lg" loading={send.isPending}>
          Send enquiry
        </Button>
      </div>
    </form>
  );
}
