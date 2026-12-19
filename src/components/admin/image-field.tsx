'use client';

import { useMutation } from '@tanstack/react-query';
import { useRef } from 'react';
import { toast } from 'sonner';
import { Button, Photo } from '@/components/ui';
import { ApiError, uploadImage } from '@/lib/api/client';

/** Upload an image file to the API's S3-compatible storage. */
export function ImageField({
  value,
  onChange,
  folder,
  label = 'Image',
}: {
  value: string;
  onChange: (url: string) => void;
  folder: string;
  label?: string;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const up = useMutation({
    mutationFn: (file: File) => uploadImage(file, folder),
    onSuccess: (result) => {
      onChange(result.url);
      toast.success('Image uploaded');
    },
    onError: (error: ApiError) => toast.error(error.message),
  });

  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-navy">{label}</p>
      <div className="flex items-start gap-3">
        <Photo
          src={value || null}
          alt="Preview"
          className="size-20 shrink-0 border border-line"
          sizes="80px"
        />
        <div className="space-y-2">
          <input
            ref={fileInput}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            tabIndex={-1}
            aria-label={`Upload ${label}`}
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) up.mutate(file);
              event.target.value = '';
            }}
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={up.isPending}
            onClick={() => fileInput.current?.click()}
          >
            Upload image
          </Button>
          <p className="text-xs text-muted">JPEG, PNG, WebP or AVIF · 5 MB max</p>
        </div>
      </div>
    </div>
  );
}
