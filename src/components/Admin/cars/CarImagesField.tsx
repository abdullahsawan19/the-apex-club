"use client";

import { filesToItems, releaseItem, type CarImageItem } from "@/lib/car-images";
import { MAX_CAR_IMAGES } from "@/lib/validations/car";
import { ImagePlus, Star, X } from "lucide-react";
import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { toast } from "sonner";

interface CarImagesFieldProps {
  items: CarImageItem[];
  mainId: string | null;
  onChange: (items: CarImageItem[], mainId: string | null) => void;
  error?: string | null;
  disabled?: boolean;
}

export default function CarImagesField({
  items,
  mainId,
  onChange,
  error,
  disabled = false,
}: CarImagesFieldProps) {
  const [isProcessing, setIsProcessing] = useState(false);

  const handleFiles = async (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const selected = Array.from(input.files ?? []);
    input.value = "";

    if (selected.length === 0) return;

    const room = MAX_CAR_IMAGES - items.length;

    if (room <= 0) {
      toast.error(`You can add up to ${MAX_CAR_IMAGES} images.`);
      return;
    }

    if (selected.length > room) {
      toast.warning(
        `Only ${room} more image(s) can be added. The rest were skipped.`,
      );
    }

    setIsProcessing(true);

    try {
      const added = await filesToItems(selected.slice(0, room));

      if (added.length === 0) {
        toast.error("Please choose image files only.");
        return;
      }

      const next = [...items, ...added];
      onChange(next, mainId ?? next[0].id);
    } catch {
      toast.error("Failed to process one of the selected images.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRemove = (id: string) => {
    const target = items.find((item) => item.id === id);
    if (!target) return;

    releaseItem(target);

    const next = items.filter((item) => item.id !== id);
    const nextMain = mainId === id ? (next[0]?.id ?? null) : mainId;
    onChange(next, nextMain);
  };

  const handleSetMain = (id: string) => {
    onChange(items, id);
  };

  const isBusy = disabled || isProcessing;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          className={`inline-flex items-center gap-2 rounded-lg border border-dashed border-border bg-muted/40 px-4 py-2 text-sm font-medium transition-colors ${
            isBusy
              ? "cursor-not-allowed opacity-60"
              : "cursor-pointer hover:bg-muted"
          }`}
        >
          <ImagePlus className="size-4 text-primary" />
          <span>
            {isProcessing ? "Processing..." : "Choose images from your device"}
          </span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={handleFiles}
            disabled={isBusy}
            className="hidden"
          />
        </label>

        <span className="text-xs text-muted-foreground">
          {items.length} / {MAX_CAR_IMAGES} images
        </span>
      </div>

      {items.length === 0 ? (
        <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-border bg-background/60 text-xs text-muted-foreground">
          No images selected yet.
        </div>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((item, index) => {
            const isMain = item.id === mainId;

            return (
              <li
                key={item.id}
                className={`group relative overflow-hidden rounded-xl border bg-muted ${
                  isMain
                    ? "border-primary ring-2 ring-primary/40"
                    : "border-border"
                }`}
              >
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={item.src}
                    alt={`Car image ${index + 1}`}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 200px, 45vw"
                    className="object-cover"
                  />
                </div>

                {isMain && (
                  <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-bold uppercase text-primary-foreground">
                    <Star className="size-3" />
                    Main
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => handleRemove(item.id)}
                  disabled={disabled}
                  aria-label={`Remove image ${index + 1}`}
                  className="absolute right-2 top-2 cursor-pointer rounded-full bg-background/80 p-1 text-foreground transition-colors hover:bg-destructive hover:text-white disabled:opacity-50"
                >
                  <X className="size-3.5" />
                </button>

                {!isMain && (
                  <button
                    type="button"
                    onClick={() => handleSetMain(item.id)}
                    disabled={disabled}
                    className="absolute inset-x-2 bottom-2 cursor-pointer rounded-md bg-background/80 py-1 text-xs font-semibold text-foreground transition-all hover:bg-primary hover:text-primary-foreground focus-visible:opacity-100 disabled:opacity-50 sm:opacity-0 sm:group-hover:opacity-100"
                  >
                    Set as main
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
