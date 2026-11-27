"use client";

import CarImagesField from "@/components/Admin/cars/CarImagesField";
import AppSelect from "@/components/ui/select";
import {
  pathsToItems,
  releaseItem,
  resolveCarImages,
  type CarImageItem,
} from "@/lib/car-images";
import {
  CAR_CATEGORY_OPTIONS,
  CAR_DRIVE_TYPE_OPTIONS,
  CAR_TRANSMISSION_OPTIONS,
  carFormSchema,
  type CarFormFields,
  type CarFormValues,
} from "@/lib/validations/car";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

const inputClass =
  "w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary";

export interface EditableCarData extends CarFormValues {
  id: string;
  slug: string;
}

interface CarEditorFormProps {
  initialCar: EditableCarData;
}

interface ImageState {
  items: CarImageItem[];
  mainId: string | null;
}

export default function CarEditorForm({ initialCar }: CarEditorFormProps) {
  const router = useRouter();
  const [imageState, setImageState] = useState<ImageState>(() => {
    const items = pathsToItems([
      initialCar.imageUrl,
      ...(initialCar.images ?? []),
    ]);
    return { items, mainId: items[0]?.id ?? null };
  });
  const [imagesError, setImagesError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CarFormFields>({
    resolver: zodResolver(carFormSchema) as Resolver<CarFormFields>,
    defaultValues: {
      name: initialCar.name,
      brand: initialCar.brand,
      horsepower: initialCar.horsepower,
      transmission: initialCar.transmission,
      driveType: initialCar.driveType,
      pricePerSession: initialCar.pricePerSession,
      category: initialCar.category,
      description: initialCar.description ?? "",
      isAvailable: initialCar.isAvailable,
    },
  });

  const transmission = watch("transmission");
  const driveType = watch("driveType");
  const category = watch("category");

  const handleImagesChange = (items: CarImageItem[], mainId: string | null) => {
    setImageState({ items, mainId });

    if (items.length > 0) setImagesError(null);
  };

  const onUpdate = async (values: CarFormFields) => {
    if (imageState.items.length === 0) {
      setImagesError("Add at least one image.");
      toast.error("A car needs at least one image.");
      return;
    }

    try {
      const { imageUrl, images } = await resolveCarImages(
        imageState.items,
        imageState.mainId,
        `${values.brand} ${values.name}`,
      );

      const res = await fetch(`/api/cars/${initialCar.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, imageUrl, images }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "Failed to update vehicle.");
        return;
      }

      toast.success(`${values.brand} ${values.name} was updated.`);

      imageState.items.forEach(releaseItem);
      router.push("/admin/cars");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Network error while updating the vehicle.",
      );
    }
  };

  const handleDelete = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setIsDeleting(true);

    try {
      const res = await fetch(`/api/cars/${initialCar.id}`, {
        method: "DELETE",
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "Failed to delete vehicle.");
        setIsDeleting(false);
        setConfirmDelete(false);
        return;
      }

      toast.success("Vehicle deleted.");
      router.push("/admin/cars");
      router.refresh();
    } catch {
      toast.error("Network error while deleting the vehicle.");
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onUpdate)}
      className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-6"
    >
      {initialCar.slug && (
        <p className="text-xs text-muted-foreground">
          Reference slug:{" "}
          <span className="font-mono text-foreground">{initialCar.slug}</span>
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="edit-name" className="text-sm font-medium">
            Car Name
          </label>
          <input
            id="edit-name"
            type="text"
            {...register("name")}
            className={inputClass}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-brand" className="text-sm font-medium">
            Brand
          </label>
          <input
            id="edit-brand"
            type="text"
            {...register("brand")}
            className={inputClass}
          />
          {errors.brand && (
            <p className="text-xs text-destructive">{errors.brand.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-hp" className="text-sm font-medium">
            Horsepower (HP)
          </label>
          <input
            id="edit-hp"
            type="number"
            {...register("horsepower")}
            className={inputClass}
          />
          {errors.horsepower && (
            <p className="text-xs text-destructive">
              {errors.horsepower.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-price" className="text-sm font-medium">
            Price Per Session ($)
          </label>
          <input
            id="edit-price"
            type="number"
            step="0.01"
            {...register("pricePerSession")}
            className={inputClass}
          />
          {errors.pricePerSession && (
            <p className="text-xs text-destructive">
              {errors.pricePerSession.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-transmission" className="text-sm font-medium">
            Transmission
          </label>
          <AppSelect
            id="edit-transmission"
            value={transmission}
            onValueChange={(value) =>
              setValue("transmission", value as CarFormFields["transmission"], {
                shouldValidate: true,
              })
            }
            options={CAR_TRANSMISSION_OPTIONS}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-drive" className="text-sm font-medium">
            Drive Type
          </label>
          <AppSelect
            id="edit-drive"
            value={driveType}
            onValueChange={(value) =>
              setValue("driveType", value as CarFormFields["driveType"], {
                shouldValidate: true,
              })
            }
            options={CAR_DRIVE_TYPE_OPTIONS}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="edit-category" className="text-sm font-medium">
            Category
          </label>
          <AppSelect
            id="edit-category"
            value={category}
            onValueChange={(value) =>
              setValue("category", value as CarFormFields["category"], {
                shouldValidate: true,
              })
            }
            options={CAR_CATEGORY_OPTIONS}
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="edit-description" className="text-sm font-medium">
          Description (optional)
        </label>
        <textarea
          id="edit-description"
          rows={3}
          {...register("description")}
          className={inputClass}
        />
        {errors.description && (
          <p className="text-xs text-destructive">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium block">Vehicle Images</label>
        <p className="text-xs text-muted-foreground">
          The main image appears on the car card. Remove images you no longer
          want, or add new ones from your device.
        </p>
        <CarImagesField
          items={imageState.items}
          mainId={imageState.mainId}
          onChange={handleImagesChange}
          error={imagesError}
          disabled={isSubmitting || isDeleting}
        />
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
          disabled={isSubmitting || isDeleting}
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
