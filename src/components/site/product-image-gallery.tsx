"use client";

import { useState } from "react";
import { Package } from "lucide-react";
import { Photo } from "@/components/ui";
import type { Product } from "@/lib/api/types";

type ProductImage = Product["images"][number];

export function ProductImageGallery({
  images,
  productName,
}: {
  images: ProductImage[];
  productName: string;
}) {
  const [selectedImageId, setSelectedImageId] = useState(images[0]?.id);
  const selectedIndex = Math.max(
    0,
    images.findIndex((image) => image.id === selectedImageId),
  );
  const selectedImage = images[selectedIndex];

  return (
    <div className="space-y-3">
      <Photo
        src={selectedImage?.url}
        alt={selectedImage?.altText ?? productName}
        className="aspect-square w-full border-2 border-line"
        sizes="(max-width: 1024px) 100vw, 50vw"
        icon={<Package className="size-20" strokeWidth={1} />}
      />
      {images.length > 1 && (
        <ul
          aria-label={`${productName} images`}
          className="grid grid-cols-4 gap-3"
        >
          {images.map((image, index) => {
            const selected = index === selectedIndex;
            return (
              <li key={image.id}>
                <button
                  type="button"
                  aria-label={`Show image ${index + 1} of ${images.length}`}
                  aria-pressed={selected}
                  onClick={() => setSelectedImageId(image.id)}
                  className={`block w-full overflow-hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                    selected ? "border-2 border-navy" : "border border-line"
                  }`}
                >
                  <Photo
                    src={image.url}
                    alt={image.altText ?? `${productName} image ${index + 1}`}
                    className="aspect-square w-full"
                    sizes="(max-width: 640px) 25vw, 12vw"
                  />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
