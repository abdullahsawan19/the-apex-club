"use client";

import { compressImageFile } from "@/lib/compressImage";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  AlertCircle,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Save,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { z } from "zod";

const editCarSchema = z.object({
  name: z.string().trim().min(2, "Car name must be at least 2 characters"),
  brand: z.string().trim().min(2, "Brand is required"),
  horsepower: z.coerce
    .number()
    .int("Horsepower must be a whole number")
    .positive("Horsepower must be greater than 0"),
  transmission: z.enum(["Manual", "Automatic", "PDK"]),
  pricePerSession: z.coerce
    .number()
    .positive("Price per session must be greater than 0"),
  category: z.enum(["Classic", "Sports", "Supercar"]),
  imageUrl: z.string().trim().min(1, "Image URL or uploaded image is required"),
  isAvailable: z.boolean(),
});

type EditCarValues = z.infer<typeof editCarSchema>;

export interface EditableCarData extends EditCarValues {
  id: string;
}

interface CarEditorFormProps {
  initialCar: EditableCarData;
}

export default function CarEditorForm({ initialCar }: CarEditorFormProps) {
  const router = useRouter();
  const [isCompressing, setIsCompressing] = useState(false);
  const [sizeInfo, setSizeInfo] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<EditCarValues>({
    resolver: zodResolver(editCarSchema) as Resolver<EditCarValues>,
    defaultValues: {
      name: initialCar.name,
      brand: initialCar.brand,
      horsepower: initialCar.horsepower,
      transmission: initialCar.transmission,
      pricePerSession: initialCar.pricePerSession,
      category: initialCar.category,
      imageUrl: initialCar.imageUrl,
      isAvailable: initialCar.isAvailable,
    },
  });

  const watchedImageUrl = watch("imageUrl");
  const activePreview = previewUrl || watchedImageUrl;

  const handleImageFileChange = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStatus(null);
    setIsCompressing(true);

    try {
      const originalKB = (file.size / 1024).toFixed(1);
      const compressed = await compressImageFile(file, {
        maxWidth: 1600,
        maxHeight: 1200,
        quality: 0.8,
        mimeType: "image/jpeg",
      });
      const compressedKB = (compressed.size / 1024).toFixed(1);

      setSizeInfo(`Compressed: ${originalKB} KB -> ${compressedKB} KB`);

      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === "string") {
          setPreviewUrl(reader.result);
          setValue("imageUrl", reader.result, { shouldValidate: true });
        }
      };
      reader.readAsDataURL(compressed);
    } catch {
      setStatus({
        type: "error",
        message: "Failed to process the selected image.",
      });
    } finally {
      setIsCompressing(false);
    }
  };

  const onUpdate = async (values: EditCarValues) => {
    setStatus(null);

    try {
      const res = await fetch(`/api/cars/${initialCar.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data?.error || "Failed to update vehicle.",
        });
        return;
      }

      setStatus({
        type: "success",
        message: "Vehicle updated. Redirecting to fleet...",
      });

      router.push("/admin/cars");
      router.refresh();
    } catch {
      setStatus({
        type: "error",
        message: "Network error while updating vehicle.",
      });
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setStatus(null);
    setIsDeleting(true);

    try {
      const res = await fetch(`/api/cars/${initialCar.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        setStatus({
          type: "error",
          message: data?.error || "Failed to delete vehicle.",
        });
        setIsDeleting(false);
        return;
      }

      router.push("/admin/cars");
      router.refresh();
    } catch {
      setStatus({
        type: "error",
        message: "Network error while deleting vehicle.",
      });
      setIsDeleting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onUpdate)}
      className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-6"
    >
      {status && (
        <div
          className={`flex items-center gap-2 p-3.5 rounded-lg text-sm border ${
            status.type === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
              : "bg-destructive/10 border-destructive/30 text-destructive"
          }`}
        >
          {status.type === "success" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className="text-sm font-medium">Car Name</label>
          <input
            type="text"
            {...register("name")}
            className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Brand</label>
          <input
            type="text"
            {...register("brand")}
            className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.brand && (
            <p className="text-xs text-destructive">{errors.brand.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Horsepower (HP)</label>
          <input
            type="number"
            {...register("horsepower")}
            className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.horsepower && (
            <p className="text-xs text-destructive">
              {errors.horsepower.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Price Per Session ($)</label>
          <input
            type="number"
            step="0.01"
            {...register("pricePerSession")}
            className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          />
          {errors.pricePerSession && (
            <p className="text-xs text-destructive">
              {errors.pricePerSession.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Transmission</label>
          <select
            {...register("transmission")}
            className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="Automatic">Automatic</option>
            <option value="Manual">Manual</option>
            <option value="PDK">PDK</option>
          </select>
        </div>

        <div className="space-y-1.5">
          <label className="text-sm font-medium">Category</label>
          <select
            {...register("category")}
            className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="Sports">Sports</option>
            <option value="Supercar">Supercar</option>
            <option value="Classic">Classic</option>
          </select>
        </div>
      </div>

      <div className="space-y-3">
        <label className="text-sm font-medium block">Vehicle Image</label>

        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-border bg-muted/40 hover:bg-muted cursor-pointer text-sm font-medium transition-colors">
            <ImagePlus className="size-4 text-primary" />
            <span>
              {isCompressing ? "Compressing..." : "Replace & Compress Image"}
            </span>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageFileChange}
              disabled={isCompressing}
              className="hidden"
            />
          </label>

          {sizeInfo && (
            <span className="text-xs text-emerald-500 font-medium">
              {sizeInfo}
            </span>
          )}
        </div>

        <input
          type="text"
          {...register("imageUrl")}
          onChange={(e) => {
            setPreviewUrl(null);
            setSizeInfo(null);
            setValue("imageUrl", e.target.value, { shouldValidate: true });
          }}
          className="w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {errors.imageUrl && (
          <p className="text-xs text-destructive">{errors.imageUrl.message}</p>
        )}

        {activePreview && (
          <div className="mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={activePreview}
              alt={`${initialCar.brand} ${initialCar.name}`}
              className="h-40 w-64 object-cover rounded-lg border border-border"
            />
          </div>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <input
          id="edit-isAvailable"
          type="checkbox"
          {...register("isAvailable")}
          className="size-4 rounded border-input accent-primary"
        />
        <label htmlFor="edit-isAvailable" className="text-sm font-medium">
          Available for track sessions
        </label>
      </div>

      <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting || isSubmitting}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
              confirmDelete
                ? "bg-destructive text-destructive-foreground hover:opacity-90"
                : "border border-destructive/40 text-destructive hover:bg-destructive/10"
            }`}
          >
            {isDeleting ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <Trash2 className="size-4" />
            )}
            <span>
              {isDeleting
                ? "Deleting..."
                : confirmDelete
                  ? "Confirm Delete"
                  : "Delete Car"}
            </span>
          </button>

          {confirmDelete && !isDeleting && (
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-3 py-2 rounded-lg text-xs text-muted-foreground hover:text-foreground cursor-pointer"
            >
              Cancel
            </button>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isCompressing || isDeleting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <Save className="size-4" />
          )}
          <span>{isSubmitting ? "Saving Changes..." : "Save Changes"}</span>
        </button>
      </div>
    </form>
  );
}
