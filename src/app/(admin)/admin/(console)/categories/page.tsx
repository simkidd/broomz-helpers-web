"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AdminTitle } from "@/components/admin/shell";
import { TableWrap, Td, Th } from "@/components/admin/search-box";
import {
  Button,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Field,
  Input,
  Skeleton,
  Textarea,
} from "@/components/ui";
import { ApiError } from "@/lib/api/client";
import { adminApi } from "@/lib/api/modules/admin.api";
import { useUser } from "@/hooks/use-user";
import { type Category } from "@/lib/api/types";

type CategoryDraft = {
  name: string;
  slug: string;
  description: string;
  imageUrl: string;
  sortOrder: string;
  isActive: boolean;
};

const draftFrom = (category?: Category): CategoryDraft => ({
  name: category?.name ?? "",
  slug: category?.slug ?? "",
  description: category?.description ?? "",
  imageUrl: category?.imageUrl ?? "",
  sortOrder: String(category?.sortOrder ?? 0),
  isActive: category?.isActive ?? true,
});

export default function CategoriesPage() {
  const { user } = useUser();
  const canEdit = user?.role === "SUPER_ADMIN";
  const queryClient = useQueryClient();
  const categories = useQuery({
    queryKey: ["categories-admin"],
    queryFn: adminApi.categories,
    enabled: canEdit,
  });
  const [editing, setEditing] = useState<Category | null | undefined>();
  const [deleting, setDeleting] = useState<Category | null>(null);
  const [deactivatePrompt, setDeactivatePrompt] = useState<Category | null>(null);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["categories-admin"] });
    await queryClient.invalidateQueries({ queryKey: ["services-admin"] });
  };
  const save = useMutation({
    mutationFn: ({ id, body }: { id?: string; body: object }) =>
      id ? adminApi.categoryUpdate(id, body) : adminApi.categoryCreate(body),
    onSuccess: async () => {
      toast.success("Category saved");
      setEditing(undefined);
      await refresh();
    },
    onError: (error: ApiError) => toast.error(error.message),
  });
  const remove = useMutation({
    mutationFn: (id: string) => adminApi.categoryRemove(id),
    onSuccess: async () => {
      toast.success("Category deleted");
      setDeleting(null);
      await refresh();
    },
    onError: (error: ApiError, id: string) => {
      if (error.status === 409 && deleting?.id === id) {
        setDeactivatePrompt(deleting);
        setDeleting(null);
        return;
      }
      toast.error(error.message);
    },
  });
  const deactivate = useMutation({
    mutationFn: (id: string) => adminApi.categoryUpdate(id, { isActive: false }),
    onSuccess: async () => {
      toast.success("Category deactivated");
      setDeactivatePrompt(null);
      await refresh();
    },
    onError: (error: ApiError) => toast.error(error.message),
  });

  if (user && !canEdit) {
    return (
      <ErrorState
        title="Access denied"
        message="Only Super Admins can manage service categories."
      />
    );
  }

  return (
    <>
      <AdminTitle title="Service categories">
        {canEdit && (
          <Button variant="gold" onClick={() => setEditing(null)}>
            New category
          </Button>
        )}
      </AdminTitle>
      {categories.isError ? (
        <ErrorState
          title="Couldn’t load categories"
          onRetry={() => void categories.refetch()}
        />
      ) : categories.isLoading ? (
        <Skeleton className="h-64" />
      ) : categories.data!.length === 0 ? (
        <EmptyState title="No service categories" />
      ) : (
        <TableWrap>
          <thead>
            <tr>
              <Th>Category</Th>
              <Th>Services</Th>
              <Th>Products</Th>
              <Th>Status</Th>
              <Th />
            </tr>
          </thead>
          <tbody>
            {categories.data!.map((category) => {
              const serviceCount = category._count?.services ?? 0;
              const productCount = category._count?.products ?? 0;
              const canDelete = serviceCount === 0 && productCount === 0;
              return (
                <tr key={category.id}>
                  <Td>
                    <span className="font-medium text-navy">
                      {category.name}
                    </span>
                    <span className="block text-xs text-muted">
                      /{category.slug}
                    </span>
                  </Td>
                  <Td>{serviceCount}</Td>
                  <Td>{productCount}</Td>
                  <Td>{category.isActive ? "Active" : "Inactive"}</Td>
                  <Td className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing(category)}
                      >
                        {canEdit ? "Edit" : "View"}
                      </Button>
                      {canEdit && canDelete && (
                        <Button
                          size="sm"
                          variant="danger"
                          aria-label={`Delete ${category.name}`}
                          onClick={() => setDeleting(category)}
                        >
                          <Trash2 className="size-4" aria-hidden />
                        </Button>
                      )}
                    </div>
                  </Td>
                </tr>
              );
            })}
          </tbody>
        </TableWrap>
      )}
      <Dialog
        open={editing !== undefined}
        onClose={() => setEditing(undefined)}
        title={editing ? `Edit ${editing.name}` : "New category"}
      >
        {editing !== undefined && (
          <CategoryForm
            key={editing?.id ?? "new"}
            category={editing}
            readOnly={!canEdit}
            saving={save.isPending}
            onCancel={() => setEditing(undefined)}
            onSave={(body) =>
              save.mutate({ id: editing?.id, body })
            }
          />
        )}
      </Dialog>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title="Delete category?"
        message={`${deleting?.name ?? "This category"} will be permanently deleted if it has no linked services or products.`}
        loading={remove.isPending}
      />
      <ConfirmDialog
        open={!!deactivatePrompt}
        onClose={() => setDeactivatePrompt(null)}
        onConfirm={() => deactivatePrompt && deactivate.mutate(deactivatePrompt.id)}
        title="Deactivate category instead?"
        message={`${deactivatePrompt?.name ?? "This category"} has linked services or products and cannot be deleted. Deactivate it instead?`}
        confirmLabel="Deactivate category"
        loading={deactivate.isPending}
      />
    </>
  );
}

function CategoryForm({
  category,
  readOnly,
  saving,
  onCancel,
  onSave,
}: {
  category: Category | null;
  readOnly: boolean;
  saving: boolean;
  onCancel: () => void;
  onSave: (body: object) => void;
}) {
  const [draft, setDraft] = useState(() => draftFrom(category ?? undefined));
  const [error, setError] = useState("");
  const set = <K extends keyof CategoryDraft>(key: K, value: CategoryDraft[K]) =>
    setDraft((current) => ({ ...current, [key]: value }));

  const submit = () => {
    if (draft.name.trim().length < 2) {
      setError("Enter a category name with at least two characters.");
      return;
    }
    if (draft.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(draft.slug)) {
      setError("Use lowercase letters, numbers, and hyphens for the slug.");
      return;
    }
    setError("");
    onSave({
      name: draft.name.trim(),
      slug: draft.slug.trim() || undefined,
      description: draft.description.trim() || undefined,
      imageUrl: draft.imageUrl.trim() || undefined,
      sortOrder: Number(draft.sortOrder) || 0,
      isActive: draft.isActive,
    });
  };

  return (
    <fieldset disabled={readOnly} className="space-y-4">
      <Field label="Name" required>
        {(props) => (
          <Input
            value={draft.name}
            onChange={(event) => set("name", event.target.value)}
            {...props}
          />
        )}
      </Field>
      <Field
        label="URL slug"
        help="Leave empty to generate from the category name. Changing an existing slug changes its public URL."
      >
        {(props) => (
          <Input
            value={draft.slug}
            onChange={(event) => set("slug", event.target.value)}
            {...props}
          />
        )}
      </Field>
      <Field label="Description">
        {(props) => (
          <Textarea
            rows={3}
            value={draft.description}
            onChange={(event) => set("description", event.target.value)}
            {...props}
          />
        )}
      </Field>
      <Field label="Image URL">
        {(props) => (
          <Input
            type="url"
            value={draft.imageUrl}
            onChange={(event) => set("imageUrl", event.target.value)}
            {...props}
          />
        )}
      </Field>
      <Field label="Sort order">
        {(props) => (
          <Input
            type="number"
            min={0}
            value={draft.sortOrder}
            onChange={(event) => set("sortOrder", event.target.value)}
            {...props}
          />
        )}
      </Field>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={draft.isActive}
          onChange={(event) => set("isActive", event.target.checked)}
          className="accent-[#071B3B]"
        />
        Active (show in service navigation when it has active services)
      </label>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
      {!readOnly && (
        <div className="flex justify-end gap-3 border-t border-line pt-4">
          <Button variant="ghost" onClick={onCancel}>
            Cancel
          </Button>
          <Button variant="gold" loading={saving} onClick={submit}>
            Save category
          </Button>
        </div>
      )}
    </fieldset>
  );
}
