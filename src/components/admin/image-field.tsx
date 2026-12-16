'use client';

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Button, Input, Photo } from '@/components/ui';
import { ApiError, uploadImage } from '@/lib/api/client';

/** Upload to the API's S3-compatible storage, or paste an existing image URL. */
export function ImageField({ value, onChange, folder, label = 'Image' }: { value: string; onChange: (url: string) => void; folder: string; label?: string }) {
  const up = useMutation({ mutationFn: (f: File) => uploadImage(f, folder), onSuccess: (r) => { onChange(r.url); toast.success('Image uploaded'); }, onError: (e: ApiError) => toast.error(e.message) });
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-navy">{label}</p>
      <div className="flex items-start gap-3">
        <Photo src={value || null} alt="Preview" className="size-20 shrink-0 border border-line" />
        <div className="flex-1 space-y-2">
          <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="https://… (or upload)" aria-label={`${label} URL`} />
          <label className="inline-block">
            <span className="sr-only">Upload {label}</span>
            <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" className="hidden" id={`up-${folder}`} onChange={(e) => { const f = e.target.files?.[0]; if (f) up.mutate(f); e.target.value = ''; }} />
            <Button type="button" variant="outline" size="sm" loading={up.isPending} onClick={() => document.getElementById(`up-${folder}`)?.click()}>Upload image</Button>
          </label>
        </div>
      </div>
    </div>
  );
}
