'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { AdminTitle } from '@/components/admin/shell';
import { ImageField } from '@/components/admin/image-field';
import { SearchBox, TableWrap, Td, Th } from '@/components/admin/search-box';
import { useAdminList } from '@/components/admin/use-list';
import { Button, ConfirmDialog, Dialog, EmptyState, ErrorState, Field, Input, Pagination, Photo, Skeleton, Textarea } from '@/components/ui';
import { ApiError } from '@/lib/api/client';
import { productsApi } from '@/lib/api/modules/products.api';
import { useUser } from '@/hooks/use-user';
import { ADMIN_ROLES, type Product } from '@/lib/api/types';
import { formatKobo, formatNairaInput, koboToNairaInput, nairaToKobo } from '@/lib/format';

export default function ProductsPage() {
  const { user } = useUser();
  const canEdit = !!user && ADMIN_ROLES.includes(user.role);
  const list = useAdminList<Product>('admin-products', '/admin/products');
  const [editing, setEditing] = useState<{ p: Product | null } | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);
  const [deactivatePrompt, setDeactivatePrompt] = useState<Product | null>(null);
  const remove = useMutation({
    mutationFn: (id: string) => productsApi.adminRemove(id),
    onSuccess: () => {
      toast.success('Product deleted');
      setDeleting(null);
      void list.refetch();
    },
    onError: (e: ApiError, id: string) => {
      if (e.status === 409 && deleting?.id === id) {
        setDeactivatePrompt(deleting);
        setDeleting(null);
        return;
      }
      toast.error(e.message);
    },
  });
  const deactivate = useMutation({
    mutationFn: (id: string) => productsApi.adminUpdate(id, { isActive: false }),
    onSuccess: () => {
      toast.success('Product deactivated');
      setDeactivatePrompt(null);
      void list.refetch();
    },
    onError: (e: ApiError) => toast.error(e.message),
  });
  return (
    <>
      <AdminTitle title="Products"><SearchBox value={list.search} onChange={list.setSearch} />{canEdit && <Button variant="gold" onClick={() => setEditing({ p: null })}>New product</Button>}</AdminTitle>
      {list.isError ? <ErrorState title="Couldn’t load products" onRetry={() => list.refetch()} /> : list.isLoading ? <Skeleton className="h-64" /> : list.data!.data.length === 0 ? <EmptyState title="No products yet" message="Add your cleaning products so customers can send order requests." /> : (
        <>
          <TableWrap>
            <thead><tr><Th>Product</Th><Th>Price</Th><Th>Stock</Th><Th>Status</Th><Th /></tr></thead>
            <tbody>{list.data!.data.map((p) => (
              <tr key={p.id}>
                <Td><div className="flex items-center gap-3"><Photo src={p.images[0]?.url} alt="" className="size-10 shrink-0" /><span className="font-medium text-navy">{p.name}</span></div></Td>
                <Td>{p.priceKobo !== null ? `${formatKobo(p.priceKobo)}${p.unit ? ` / ${p.unit}` : ''}` : 'On request'}</Td>
                <Td>{p.stockQuantity}</Td><Td>{p.isActive ? 'Active' : 'Inactive'}</Td>
                <Td className="text-right"><div className="flex justify-end gap-2"><Button size="sm" variant="outline" onClick={() => setEditing({ p })}>{canEdit ? 'Edit' : 'View'}</Button>{canEdit && <Button size="sm" variant="danger" aria-label={`Delete ${p.name}`} onClick={() => setDeleting(p)}><Trash2 className="size-4" aria-hidden /></Button>}</div></Td>
              </tr>))}</tbody>
          </TableWrap>
          <div className="mt-4"><Pagination meta={list.data!.meta} onPage={list.setPage} /></div>
        </>
      )}
      <Dialog open={!!editing} onClose={() => setEditing(null)} title={editing?.p ? 'Edit product' : 'New product'} wide>
        {editing && <ProductForm key={editing.p?.id ?? 'new'} product={editing.p} readOnly={!canEdit} onDone={() => { setEditing(null); void list.refetch(); }} />}
      </Dialog>
      <ConfirmDialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        onConfirm={() => deleting && remove.mutate(deleting.id)}
        title="Delete product?"
        message={`${deleting?.name ?? 'This product'} will be removed permanently if it has no booking or product-order history.`}
        loading={remove.isPending}
      />
      <ConfirmDialog
        open={!!deactivatePrompt}
        onClose={() => setDeactivatePrompt(null)}
        onConfirm={() => deactivatePrompt && deactivate.mutate(deactivatePrompt.id)}
        title="Deactivate product instead?"
        message={`${deactivatePrompt?.name ?? 'This product'} appears in existing orders and cannot be permanently deleted. Deactivate it to hide it from the store?`}
        confirmLabel="Deactivate product"
        loading={deactivate.isPending}
      />
    </>
  );
}

function ProductForm({ product, readOnly, onDone }: { product: Product | null; readOnly: boolean; onDone: () => void }) {
  const qc = useQueryClient();
  const [f, setF] = useState({ name: product?.name ?? '', description: product?.description ?? '', unit: product?.unit ?? '', price: koboToNairaInput(product?.priceKobo), minQty: String(product?.minOrderQuantity ?? 1), stockQuantity: String(product?.stockQuantity ?? 0), isActive: product?.isActive ?? true });
  const [images, setImages] = useState(product?.images ?? []);
  const [newImg, setNewImg] = useState('');
  const [imageToRemove, setImageToRemove] = useState<{ id: string; url: string } | null>(null);
  const [err, setErr] = useState<Record<string, string>>({});
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((p) => ({ ...p, [k]: v }));
  const saved = useMutation({
    mutationFn: (body: object) => (product ? productsApi.adminUpdate(product.id, body) : productsApi.adminCreate(body)),
    onSuccess: () => { toast.success('Product saved'); void qc.invalidateQueries({ queryKey: ['admin-products'] }); onDone(); }, onError: (e: ApiError) => toast.error(e.message),
  });
  const addImg = useMutation({
    mutationFn: (url: string) => productsApi.adminAddImage(product!.id, url),
    onSuccess: (i) => { setImages((x) => [...x, i]); setNewImg(''); }, onError: (e: ApiError) => toast.error(e.message),
  });
  const delImg = useMutation({
    mutationFn: (id: string) => productsApi.adminRemoveImage(product!.id, id),
    onSuccess: (_, id) => { setImages((x) => x.filter((i) => i.id !== id)); setImageToRemove(null); }, onError: (e: ApiError) => toast.error(e.message),
  });
  const submit = () => {
    const e: Record<string, string> = {};
    if (f.name.trim().length < 2) e.name = 'Enter a name';
    if (f.description.trim().length < 5) e.description = 'Add a description';
    const price = f.price ? nairaToKobo(f.price) : null;
    if (f.price && price === null) e.price = 'Enter an amount in naira';
    const stockQuantity = Number(f.stockQuantity);
    if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
      e.stockQuantity = 'Enter a stock quantity of 0 or more';
    }
    setErr(e);
    if (Object.keys(e).length) return;
    saved.mutate({ name: f.name.trim(), description: f.description.trim(), unit: f.unit.trim() || undefined, priceKobo: price, minOrderQuantity: Number(f.minQty) || 1, stockQuantity, isActive: f.isActive });
  };
  return (
    <fieldset disabled={readOnly} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" required error={err.name}>{(p) => <Input value={f.name} onChange={(e) => set('name', e.target.value)} {...p} />}</Field>
        <Field label="Unit" help="e.g. litre, pack">{(p) => <Input value={f.unit} onChange={(e) => set('unit', e.target.value)} {...p} />}</Field>
        <Field label="Description" required error={err.description} className="sm:col-span-2">{(p) => <Textarea rows={4} value={f.description} onChange={(e) => set('description', e.target.value)} {...p} />}</Field>
        <Field label="Price (₦)" error={err.price} help="Leave empty for “price on request”.">{(p) => <Input inputMode="decimal" value={f.price} onChange={(e) => set('price', formatNairaInput(e.target.value))} {...p} />}</Field>
        <Field label="Minimum order quantity">{(p) => <Input type="number" min={1} value={f.minQty} onChange={(e) => set('minQty', e.target.value)} {...p} />}</Field>
        <Field label="Stock quantity" error={err.stockQuantity}>{(p) => <Input type="number" min={0} step={1} value={f.stockQuantity} onChange={(e) => set('stockQuantity', e.target.value)} {...p} />}</Field>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.isActive} onChange={(e) => set('isActive', e.target.checked)} className="accent-[#071B3B]" />Active (visible on the site)</label>
      </div>
      {product ? (
        <div className="border-t border-line pt-4"><h3 className="mb-3 text-lg">Images</h3>
          <ul className="mb-3 flex flex-wrap gap-3">{images.map((i) => <li key={i.id} className="relative"><Photo src={i.url} alt={i.altText ?? ''} className="size-20" />{!readOnly && <button type="button" aria-label="Remove image" onClick={() => setImageToRemove({ id: i.id, url: i.url })} className="absolute -right-2 -top-2 rounded-full bg-red-700 p-1 text-white"><Trash2 className="size-3" /></button>}</li>)}</ul>
          {!readOnly && <div className="space-y-2"><ImageField value={newImg} onChange={setNewImg} folder="products" label="Add an image" /><Button type="button" size="sm" variant="outline" disabled={!newImg} loading={addImg.isPending} onClick={() => addImg.mutate(newImg)}>Attach image</Button></div>}
        </div>
      ) : <p className="text-sm text-muted">Save the product first, then add images.</p>}
      {!readOnly && <div className="flex justify-end gap-3 border-t border-line pt-4"><Button type="button" variant="ghost" onClick={onDone}>Cancel</Button><Button type="button" variant="gold" loading={saved.isPending} onClick={submit}>Save product</Button></div>}
      <ConfirmDialog
        open={!!imageToRemove}
        onClose={() => setImageToRemove(null)}
        onConfirm={() => imageToRemove && delImg.mutate(imageToRemove.id)}
        title="Remove product image?"
        message="This image will be detached from the product."
        loading={delImg.isPending}
        confirmLabel="Remove image"
      />
    </fieldset>
  );
}
