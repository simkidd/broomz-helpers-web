"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Star, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminTitle } from "@/components/admin/shell";
import {
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Select,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { useUser } from "@/hooks/use-user";
import { ApiError } from "@/lib/api/client";
import { adminApi } from "@/lib/api/modules/admin.api";
import { ADMIN_ROLES, type Testimonial } from "@/lib/api/types";

type Draft = {
  customerName: string;
  roleOrLocation: string;
  serviceName: string;
  rating: string;
  quote: string;
  isPublished: boolean;
};

const draftFrom = (t?: Testimonial): Draft => ({
  customerName: t?.customerName ?? "",
  roleOrLocation: t?.roleOrLocation ?? "",
  serviceName: t?.serviceName ?? "",
  rating: String(t?.rating ?? 5),
  quote: t?.quote ?? "",
  isPublished: t?.isPublished ?? true,
});

export default function AdminTestimonialsPage() {
  const { user } = useUser();
  const canEdit = !!user && ADMIN_ROLES.includes(user.role);
  const qc = useQueryClient();
  const reviews = useQuery({
    queryKey: ["admin-testimonials"],
    queryFn: adminApi.testimonialsList,
  });

  const [editing, setEditing] = useState<Testimonial | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(() => draftFrom());
  const [err, setErr] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<Testimonial | null>(null);

  const open = (target: Testimonial | "new") => {
    setErr({});
    setDraft(target === "new" ? draftFrom() : draftFrom(target));
    setEditing(target);
  };

  const save = useMutation({
    mutationFn: (body: object) =>
      editing === "new"
        ? adminApi.testimonialCreate(body)
        : adminApi.testimonialUpdate((editing as Testimonial).id, body),
    onSuccess: () => {
      toast.success(editing === "new" ? "Review added" : "Review updated");
      setEditing(null);
      void qc.invalidateQueries({ queryKey: ["admin-testimonials"] });
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.testimonialRemove(id),
    onSuccess: () => {
      toast.success("Review removed");
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ["admin-testimonials"] });
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const submit = () => {
    const nextErr: Record<string, string> = {};
    if (draft.customerName.trim().length < 2)
      nextErr.customerName = "Customer name is required";
    if (draft.quote.trim().length < 10)
      nextErr.quote = "Review quote must be at least 10 characters";
    setErr(nextErr);
    if (Object.keys(nextErr).length) return;
    save.mutate({
      customerName: draft.customerName.trim(),
      roleOrLocation: draft.roleOrLocation.trim() || null,
      serviceName: draft.serviceName.trim() || null,
      rating: Number(draft.rating) || 5,
      quote: draft.quote.trim(),
      isPublished: draft.isPublished,
    });
  };

  return (
    <>
      <AdminTitle title="Customer reviews">
        {canEdit && (
          <Button variant="gold" onClick={() => open("new")}>
            Add review
          </Button>
        )}
      </AdminTitle>

      {reviews.isError ? (
        <ErrorState
          title="Couldn’t load reviews"
          onRetry={() => reviews.refetch()}
        />
      ) : reviews.isLoading ? (
        <Skeleton className="h-48" />
      ) : reviews.data!.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          message="Add verified customer feedback to display on the homepage."
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {reviews.data!.map((t) => (
            <article
              key={t.id}
              className="flex flex-col border-2 border-line bg-white p-5 brutal-shadow-sm"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex gap-0.5 text-gold-dark" aria-label={`${t.rating} out of 5 stars`}>
                  {Array.from({ length: t.rating }).map((_, idx) => (
                    <Star key={idx} className="size-4 fill-current" aria-hidden />
                  ))}
                </div>
                <span
                  className={`border px-2 py-0.5 text-[11px] font-bold ${
                    t.isPublished
                      ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                      : "border-zinc-400 bg-zinc-100 text-zinc-600"
                  }`}
                >
                  {t.isPublished ? "Published" : "Hidden"}
                </span>
              </div>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-ink">
                “{t.quote}”
              </p>
              <div className="mt-4 border-t border-line/20 pt-3">
                <p className="text-sm font-bold text-navy">{t.customerName}</p>
                <p className="text-xs text-muted">
                  {[t.roleOrLocation, t.serviceName].filter(Boolean).join(" · ") ||
                    "—"}
                </p>
              </div>
              {canEdit && (
                <div className="mt-4 flex items-center justify-between gap-2">
                  <Button size="sm" variant="outline" onClick={() => open(t)}>
                    Edit
                  </Button>
                  <button
                    type="button"
                    aria-label={`Delete review by ${t.customerName}`}
                    onClick={() => setDeleting(t)}
                    className="border border-line p-2 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="size-4" aria-hidden />
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add customer review" : "Edit customer review"}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Customer name"
            required
            error={err.customerName}
            className="sm:col-span-2"
          >
            {(p) => (
              <Input
                placeholder="e.g. Adaobi N."
                value={draft.customerName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, customerName: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <Field label="Location / role">
            {(p) => (
              <Input
                placeholder="e.g. Shelter Afrique, Uyo"
                value={draft.roleOrLocation}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, roleOrLocation: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <Field label="Service">
            {(p) => (
              <Input
                placeholder="e.g. Deep Cleaning"
                value={draft.serviceName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, serviceName: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <Field label="Rating" className="sm:col-span-2">
            {(p) => (
              <Select
                value={draft.rating}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, rating: e.target.value }))
                }
                {...p}
              >
                <option value="5">5 stars</option>
                <option value="4">4 stars</option>
                <option value="3">3 stars</option>
                <option value="2">2 stars</option>
                <option value="1">1 star</option>
              </Select>
            )}
          </Field>
          <Field
            label="Review quote"
            required
            error={err.quote}
            className="sm:col-span-2"
          >
            {(p) => (
              <Textarea
                rows={4}
                placeholder="What did the customer say?"
                value={draft.quote}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, quote: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <label className="flex items-center gap-2 text-sm sm:col-span-2">
            <input
              type="checkbox"
              checked={draft.isPublished}
              onChange={(e) =>
                setDraft((d) => ({ ...d, isPublished: e.target.checked }))
              }
              className="accent-[#071B3B]"
            />
            Published on website
          </label>
          <div className="flex justify-end gap-3 border-t border-line pt-4 sm:col-span-2">
            <Button variant="ghost" onClick={() => setEditing(null)}>
              Cancel
            </Button>
            <Button variant="gold" loading={save.isPending} onClick={submit}>
              Save
            </Button>
          </div>
        </div>
      </Dialog>

      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title="Delete review?"
        message={`Remove the review by ${deleting?.customerName}?`}
        loading={remove.isPending}
      />
    </>
  );
}
