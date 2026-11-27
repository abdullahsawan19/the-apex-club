import { z } from "zod";

export const CAR_TRANSMISSIONS = ["Manual", "Automatic", "PDK"] as const;
export const CAR_CATEGORIES = ["Classic", "Sports", "Supercar"] as const;
export const CAR_DRIVE_TYPES = ["RWD", "AWD", "FWD"] as const;

export type CarTransmission = (typeof CAR_TRANSMISSIONS)[number];
export type CarCategory = (typeof CAR_CATEGORIES)[number];
export type CarDriveType = (typeof CAR_DRIVE_TYPES)[number];

export const CAR_DRIVE_TYPE_LABELS: Record<CarDriveType, string> = {
  RWD: "RWD (Rear-wheel drive)",
  AWD: "AWD (All-wheel drive)",
  FWD: "FWD (Front-wheel drive)",
};

export const MAX_CAR_IMAGES = 9;

export const CAR_IMAGE_PATH_REGEX =
  /^\/cars\/[a-z0-9][a-z0-9._-]*\.(webp|jpe?g|png)$/i;

export const carSchema = z.object({
  name: z.string().trim().min(2, "Car name must be at least 2 characters"),
  brand: z.string().trim().min(2, "Brand is required"),
  horsepower: z.coerce
    .number()
    .int("Horsepower must be a whole number")
    .positive("Horsepower must be greater than 0"),
  transmission: z.enum(CAR_TRANSMISSIONS),
  driveType: z.enum(CAR_DRIVE_TYPES),
  pricePerSession: z.coerce
    .number()
    .positive("Price per session must be greater than 0"),
  category: z.enum(CAR_CATEGORIES),
  imageUrl: z.string().trim().min(1, "At least one image is required"),
  images: z
    .array(
      z
        .string()
        .trim()
        .regex(
          CAR_IMAGE_PATH_REGEX,
          "Gallery images must be saved under /cars/",
        ),
    )
    .max(MAX_CAR_IMAGES - 1, `Maximum ${MAX_CAR_IMAGES} images in total`)
    .optional(),
  description: z
    .string()
    .trim()
    .max(600, "Description must be 600 characters or less")
    .optional(),
  isAvailable: z.boolean(),
});

export const carCreateSchema = carSchema.extend({
  isAvailable: z.boolean().default(true),
});

export const carUpdateSchema = carSchema.partial();

export const carFormSchema = carSchema.omit({ imageUrl: true, images: true });

export type CarFormValues = z.infer<typeof carSchema>;
export type CarFormFields = z.infer<typeof carFormSchema>;

export const CAR_TRANSMISSION_OPTIONS = CAR_TRANSMISSIONS.map((value) => ({
  value,
  label: value,
}));

export const CAR_CATEGORY_OPTIONS = CAR_CATEGORIES.map((value) => ({
  value,
  label: value,
}));

export const CAR_DRIVE_TYPE_OPTIONS = CAR_DRIVE_TYPES.map((value) => ({
  value,
  label: CAR_DRIVE_TYPE_LABELS[value],
}));
