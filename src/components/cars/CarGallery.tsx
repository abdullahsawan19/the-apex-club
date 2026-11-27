"use client";

import CarImage from "@/components/cars/CarImage";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState, type KeyboardEvent } from "react";

interface CarGalleryProps {
  images: string[];
  alt: string;
}

export default function CarGallery({ images, alt }: CarGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const total = images.length;

  if (total === 0) {
    return (
      <div className="aspect-[16/10] w-full rounded-xl border border-border bg-muted" />
    );
  }

  const safeIndex = Math.min(activeIndex, total - 1);

  const showPrevious = () => setActiveIndex((safeIndex - 1 + total) % total);
  const showNext = () => setActiveIndex((safeIndex + 1) % total);

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft") showPrevious();
    if (event.key === "ArrowRight") showNext();
  };

  return (
    <div
      className="space-y-3 focus-visible:outline-none"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label="Car image gallery"
    >
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-muted">
        <CarImage
          src={images[safeIndex]}
          alt={`${alt} - image ${safeIndex + 1}`}
          sizes="(min-width: 1024px) 60vw, 100vw"
          priority
        />

        {total > 1 && (
          <>
            <button
              type="button"
              onClick={showPrevious}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-background/80 p-2 backdrop-blur transition-colors hover:bg-background"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer rounded-full bg-background/80 p-2 backdrop-blur transition-colors hover:bg-background"
            >
              <ChevronRight className="size-5" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-background/80 px-2.5 py-0.5 text-xs font-semibold backdrop-blur">
              {safeIndex + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <ul className="grid grid-cols-4 gap-2 sm:grid-cols-5">
          {images.map((image, index) => {
            const active = index === safeIndex;

            return (
              <li key={`${image.slice(0, 40)}-${index}`}>
                <button
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Show image ${index + 1}`}
                  aria-current={active}
                  className={`relative block aspect-[4/3] w-full cursor-pointer overflow-hidden rounded-lg border transition-all ${
                    active
                      ? "border-primary ring-2 ring-primary/40"
                      : "border-border opacity-70 hover:opacity-100"
                  }`}
                >
                  <CarImage
                    src={image}
                    alt=""
                    sizes="(min-width: 640px) 12vw, 22vw"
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
