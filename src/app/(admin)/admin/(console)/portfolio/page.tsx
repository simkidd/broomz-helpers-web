"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { ImageField } from "@/components/admin/image-field";
import { AdminTitle } from "@/components/admin/shell";
import {
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Photo,
  Select,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { useUser } from "@/hooks/use-user";
import { ApiError } from "@/lib/api/client";
import { adminApi } from "@/lib/api/modules/admin.api";
import { ADMIN_ROLES, type PortfolioItem } from "@/lib/api/types";
import { fmtDate } from "@/lib/format";

type Draft = {
  title: string;
  categoryId: string;
  serviceName: string;
  location: string;
  summary: string;
  imageUrl: string;
  beforeImageUrl: string;
  completedAt: string;
  isPublished: boolean;
};

const draftFrom = (item?: PortfolioItem): Draft => ({
  title: item?.title ?? "",
  categoryId: item?.categoryId ?? "",
  serviceName: item?.serviceName ?? "",
  location: item?.location ?? "",
  summary: item?.summary ?? "",
  imageUrl: item?.imageUrl ?? "",
  beforeImageUrl: item?.beforeImageUrl ?? "",
  completedAt: item?.completedAt ? item.completedAt.slice(0, 10) : "",
  isPublished: item?.isPublished ?? true,
});

export default function AdminPortfolioPage() {
  const { user } = useUser();
  const canEdit = !!user && ADMIN_ROLES.includes(user.role);
  const qc = useQueryClient();
  const items = useQuery({
    queryKey: ["admin-portfolio"],
    queryFn: adminApi.portfolioList,
  });
  const categories = useQuery({
    queryKey: ["categories-admin"],
    queryFn: adminApi.categories,
  });

  const [editing, setEditing] = useState<PortfolioItem | "new" | null>(null);
  const [draft, setDraft] = useState<Draft>(() => draftFrom());
  const [err, setErr] = useState<Record<string, string>>({});
  const [deleting, setDeleting] = useState<PortfolioItem | null>(null);

  const open = (target: PortfolioItem | "new") => {
    setErr({});
    setDraft(target === "new" ? draftFrom() : draftFrom(target));
    setEditing(target);
  };

  const save = useMutation({
    mutationFn: (body: object) =>
      editing === "new"
        ? adminApi.portfolioCreate(body)
        : adminApi.portfolioUpdate((editing as PortfolioItem).id, body),
    onSuccess: () => {
      toast.success(editing === "new" ? "Job photo added" : "Job photo updated");
      setEditing(null);
      void qc.invalidateQueries({ queryKey: ["admin-portfolio"] });
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.portfolioRemove(id),
    onSuccess: () => {
      toast.success("Job photo removed");
      setDeleting(null);
      void qc.invalidateQueries({ queryKey: ["admin-portfolio"] });
    },
    onError: (e: ApiError) => toast.error(e.message),
  });

  const submit = () => {
    const nextErr: Record<string, string> = {};
    if (draft.title.trim().length < 2) nextErr.title = "Title is required";
    if (!draft.imageUrl.trim()) nextErr.imageUrl = "Upload a finished job photo";
    setErr(nextErr);
    if (Object.keys(nextErr).length) return;
    save.mutate({
      title: draft.title.trim(),
      categoryId: draft.categoryId || null,
      serviceName: draft.serviceName.trim() || null,
      location: draft.location.trim() || null,
      summary: draft.summary.trim() || null,
      imageUrl: draft.imageUrl.trim(),
      beforeImageUrl: draft.beforeImageUrl.trim() || null,
      completedAt: draft.completedAt || null,
      isPublished: draft.isPublished,
    });
  };

  return (
    <>
      <AdminTitle title="Our work (Job showcase)">
        {canEdit && (
          <Button variant="gold" onClick={() => open("new")}>
            Add job photo
          </Button>
        )}
      </AdminTitle>

      {items.isError ? (
        <ErrorState
          title="Couldn’t load job showcase"
          onRetry={() => items.refetch()}
        />
      ) : items.isLoading ? (
        <Skeleton className="h-48" />
      ) : items.data!.length === 0 ? (
        <EmptyState
          title="No job photos yet"
          message="Upload real photos of completed cleaning, fumigation, moving, or design jobs to showcase on the website."
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.data!.map((item) => (
            <article
              key={item.id}
              className="flex flex-col border-2 border-line bg-white brutal-shadow-sm"
            >
              <Photo
                src={item.imageUrl}
                alt={item.title}
                className="aspect-[4/3] w-full border-b-2 border-line"
              />
              <div className="flex flex-1 flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-base font-bold text-navy">{item.title}</h2>
                  <span
                    className={`shrink-0 border px-2 py-0.5 text-[11px] font-bold ${
                      item.isPublished
                        ? "border-emerald-700 bg-emerald-50 text-emerald-800"
                        : "border-zinc-400 bg-zinc-100 text-zinc-600"
                    }`}
                  >
                    {item.isPublished ? "Published" : "Hidden"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted">
                  {[
                    item.category?.name ?? item.serviceName,
                    item.location,
                    item.completedAt ? fmtDate(item.completedAt) : null,
                  ]
                    .filter(Boolean)
                    .join(" · ") || "—"}
                </p>
                {item.summary && (
                  <p className="mt-2 line-clamp-2 text-xs text-muted">
                    {item.summary}
                  </p>
                )}
                {canEdit && (
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => open(item)}
                    >
                      Edit
                    </Button>
                    <button
                      type="button"
                      aria-label={`Delete ${item.title}`}
                      onClick={() => setDeleting(item)}
                      className="border border-line p-2 text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="size-4" aria-hidden />
                    </button>
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <Dialog
        open={!!editing}
        onClose={() => setEditing(null)}
        title={editing === "new" ? "Add job photo" : "Edit job photo"}
        wide
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Job title" required error={err.title} className="sm:col-span-2">
            {(p) => (
              <Input
                placeholder="e.g. Post-Construction Deep Clean — 4-Bed Duplex"
                value={draft.title}
                onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                {...p}
              />
            )}
          </Field>
          <Field label="Service category">
            {(p) => (
              <Select
                value={draft.categoryId}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, categoryId: e.target.value }))
                }
                {...p}
              >
                <option value="">Select category…</option>
                {(categories.data ?? []).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <Field label="Service label (optional)">
            {(p) => (
              <Input
                placeholder="e.g. Janitorial Cleaning"
                value={draft.serviceName}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, serviceName: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <Field label="Location">
            {(p) => (
              <Input
                placeholder="e.g. Ewet Housing Estate, Uyo"
                value={draft.location}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, location: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <Field label="Completed date">
            {(p) => (
              <Input
                type="date"
                value={draft.completedAt}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, completedAt: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <Field label="Short summary" className="sm:col-span-2">
            {(p) => (
              <Textarea
                rows={2}
                placeholder="Brief note on the work done…"
                value={draft.summary}
                onChange={(e) =>
                  setDraft((d) => ({ ...d, summary: e.target.value }))
                }
                {...p}
              />
            )}
          </Field>
          <div className="sm:col-span-2">
            <ImageField
              value={draft.imageUrl}
              onChange={(url) => setDraft((d) => ({ ...d, imageUrl: url }))}
              folder="portfolio"
              label="Finished job photo *"
            />
            {err.imageUrl && (
              <p className="mt-1 text-xs text-red-700">{err.imageUrl}</p>
            )}
          </div>
          <div className="sm:col-span-2">
            <ImageField
              value={draft.beforeImageUrl}
              onChange={(url) =>
                setDraft((d) => ({ ...d, beforeImageUrl: url }))
              }
              folder="portfolio"
              label="Before photo (optional)"
            />
          </div>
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
        title="Delete job photo?"
        message={`Remove “${deleting?.title}” from the job showcase?`}
        loading={remove.isPending}
      />
    </>
  );
}
