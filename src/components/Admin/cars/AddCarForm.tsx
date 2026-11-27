"use client";

import CarImagesField from "@/components/Admin/cars/CarImagesField";
import AppSelect from "@/components/ui/select";
import {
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
} from "@/lib/validations/car";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { toast } from "sonner";

const inputClass =
  "w-full px-3.5 py-2 rounded-lg bg-background border border-input text-sm focus:outline-none focus:ring-2 focus:ring-primary";

const DEFAULT_VALUES: CarFormFields = {
  name: "",
  brand: "",
  horsepower: 400,
  transmission: "Automatic",
  driveType: "RWD",
  pricePerSession: 250,
  category: "Sports",
  description: "",
  isAvailable: true,
};

interface AddCarFormProps {
  onSuccess?: () => void;
}

export default function AddCarForm({ onSuccess }: AddCarFormProps) {
  const router = useRouter();
  const [imageItems, setImageItems] = useState<CarImageItem[]>([]);
  const [mainImageId, setMainImageId] = useState<string | null>(null);
  const [imagesError, setImagesError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CarFormFields>({
    resolver: zodResolver(carFormSchema) as Resolver<CarFormFields>,
    defaultValues: DEFAULT_VALUES,
  });

  const transmission = watch("transmission");
  const driveType = watch("driveType");
  const category = watch("category");

  const handleImagesChange = (items: CarImageItem[], mainId: string | null) => {
    setImageItems(items);
    setMainImageId(mainId);

    if (items.length > 0) setImagesError(null);
  };

  const onSubmit = async (values: CarFormFields) => {
    if (imageItems.length === 0) {
      setImagesError("Add at least one image.");
      toast.error("Add at least one image before saving.");
      return;
    }

    try {
      const { imageUrl, images } = await resolveCarImages(
        imageItems,
        mainImageId,
        `${values.brand} ${values.name}`,
      );

      const res = await fetch("/api/cars", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, imageUrl, images }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data?.error || "Failed to add vehicle.");
        return;
      }

      toast.success(`${values.brand} ${values.name} was added to the fleet.`);

      imageItems.forEach(releaseItem);
      reset(DEFAULT_VALUES);
      setImageItems([]);
      setMainImageId(null);
      router.refresh();
      onSuccess?.();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Network error while saving the vehicle.",
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="p-6 bg-card border border-border rounded-xl shadow-sm space-y-6"
    >
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div>
          <h2 className="text-xl font-bold">Add New Track Car</h2>
          <p className="text-sm text-muted-foreground">
            Enter the vehicle specifications and choose its photos from your
            device.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label htmlFor="add-name" className="text-sm font-medium">
            Car Name
          </label>
          <input
            id="add-name"
            type="text"
            placeholder="e.g., 911 GT3 RS"
            {...register("name")}
            className={inputClass}
          />
          {errors.name && (
            <p className="text-xs text-destructive">{errors.name.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="add-brand" className="text-sm font-medium">
            Brand
          </label>
          <input
            id="add-brand"
            type="text"
            placeholder="e.g., Porsche"
            {...register("brand")}
            className={inputClass}
          />
          {errors.brand && (
            <p className="text-xs text-destructive">{errors.brand.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="add-hp" className="text-sm font-medium">
            Horsepower (HP)
          </label>
          <input
            id="add-hp"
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
          <label htmlFor="add-price" className="text-sm font-medium">
            Price Per Session ($)
          </label>
          <input
            id="add-price"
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
          <label htmlFor="add-transmission" className="text-sm font-medium">
            Transmission
          </label>
          <AppSelect
            id="add-transmission"
            value={transmission}
            onValueChange={(value) =>
              setValue("transmission", value as CarFormFields["transmission"], {
                shouldValidate: true,
              })
            }
            options={CAR_TRANSMISSION_OPTIONS}
          />
          {errors.transmission && (
            <p className="text-xs text-destructive">
              {errors.transmission.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="add-drive" className="text-sm font-medium">
            Drive Type
          </label>
          <AppSelect
            id="add-drive"
            value={driveType}
            onValueChange={(value) =>
              setValue("driveType", value as CarFormFields["driveType"], {
                shouldValidate: true,
              })
            }
            options={CAR_DRIVE_TYPE_OPTIONS}
          />
          {errors.driveType && (
            <p className="text-xs text-destructive">
              {errors.driveType.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <label htmlFor="add-category" className="text-sm font-medium">
            Category
          </label>
          <AppSelect
            id="add-category"
            value={category}
            onValueChange={(value) =>
              setValue("category", value as CarFormFields["category"], {
                shouldValidate: true,
              })
            }
            options={CAR_CATEGORY_OPTIONS}
          />
          {errors.category && (
            <p className="text-xs text-destructive">
              {errors.category.message}
            </p>
          )}
        </div>
      </div>

      <div className="space-y-1.5">
        <label htmlFor="add-description" className="text-sm font-medium">
          Description (optional)
        </label>
        <textarea
          id="add-description"
          rows={3}
          placeholder="Short description shown on the car page..."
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
          The main image appears on the car card. The other images appear in the
          car gallery.
        </p>
        <CarImagesField
          items={imageItems}
          mainId={mainImageId}
          onChange={handleImagesChange}
          error={imagesError}
          disabled={isSubmitting}
        />
      </div>

      <div className="flex items-center gap-2.5">
        <input
          id="isAvailable"
          type="checkbox"
          {...register("isAvailable")}
          className="size-4 rounded border-input accent-primary"
        />
        <label htmlFor="isAvailable" className="text-sm font-medium">
          Available for track sessions
        </label>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity cursor-pointer"
        >
          {isSubmitting && <Loader2 className="size-4 animate-spin" />}
          <span>{isSubmitting ? "Uploading & saving..." : "Save Vehicle"}</span>
        </button>
      </div>
    </form>
  );
}
