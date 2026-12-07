"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getCategoryBadgeColor } from "@/data/categories";

type Props = {
  images: string[];
  studioName: string;
  category: string;
};

export default function StudioGallery({
  images,
  studioName,
  category,
}: Props) {
  const validImages = images.filter((img) => typeof img === "string" && img.trim().length > 0);
  const [currentImage, setCurrentImage] = useState(0);

  if (validImages.length === 0) {
    return null;
  }

  const safeIndex = currentImage >= validImages.length ? 0 : currentImage;

  const previousImage = () => {
    setCurrentImage((prev) =>
      prev === 0 ? validImages.length - 1 : prev - 1
    );
  };

  const nextImage = () => {
    setCurrentImage((prev) =>
      prev === validImages.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <div className="space-y-4">
      <div className="relative aspect-[16/10] overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={validImages[safeIndex]}
          alt={studioName}
          className="h-full w-full object-cover"
        />

        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />

        <span
          className={`absolute left-4 top-4 rounded-full px-3 py-1 text-[11px] font-semibold text-white shadow-sm ${getCategoryBadgeColor(
            category
          )}`}
        >
          {category}
        </span>

        {validImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={previousImage}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow transition hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
            >
              <ChevronLeft size={22} />
            </button>

            <button
              type="button"
              onClick={nextImage}
              aria-label="Next image"
              className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-slate-900 shadow transition hover:bg-white dark:bg-slate-900/90 dark:text-white dark:hover:bg-slate-900"
            >
              <ChevronRight size={22} />
            </button>
          </>
        )}

        <span className="absolute bottom-4 right-4 rounded-full bg-black/65 px-3 py-1 text-xs font-medium text-white">
          {safeIndex + 1} / {validImages.length}
        </span>
      </div>

      {validImages.length > 1 && (
        <div className="flex gap-3 overflow-x-auto pb-2">
          {validImages.map((image, index) => (
            <button
              key={`${image}-${index}`}
              type="button"
              onClick={() => setCurrentImage(index)}
              aria-label={`View image ${index + 1}`}
              className={`h-20 w-28 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                safeIndex === index
                  ? "border-emerald-500 ring-2 ring-emerald-500/30"
                  : "border-transparent opacity-80 hover:opacity-100"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image}
                alt={`${studioName} ${index + 1}`}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
