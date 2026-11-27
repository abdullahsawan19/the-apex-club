import {
  CAR_CATEGORIES,
  CAR_DRIVE_TYPES,
  CAR_TRANSMISSIONS,
  type CarCategory,
  type CarDriveType,
  type CarTransmission,
} from "@/lib/validations/car";
import mongoose, { Document, models, Schema } from "mongoose";

export interface ICar extends Document {
  name: string;
  brand: string;
  slug: string;
  horsepower: number;
  transmission: CarTransmission;
  driveType: CarDriveType;
  pricePerSession: number;
  imageUrl: string;
  images: string[];
  description?: string;
  category: CarCategory;
  isAvailable: boolean;
}

const CarSchema = new Schema<ICar>(
  {
    name: { type: String, required: true },
    brand: { type: String, required: true },
    slug: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
      lowercase: true,
    },
    horsepower: { type: Number, required: true },
    transmission: {
      type: String,
      enum: [...CAR_TRANSMISSIONS],
      required: true,
    },
    driveType: {
      type: String,
      enum: [...CAR_DRIVE_TYPES],
      default: "RWD",
    },
    pricePerSession: { type: Number, required: true },
    imageUrl: { type: String, required: true },
    images: { type: [String], default: [] },
    description: { type: String, default: "", trim: true },
    category: {
      type: String,
      enum: [...CAR_CATEGORIES],
      required: true,
    },
    isAvailable: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  },
);

const Car = models.Car || mongoose.model<ICar>("Car", CarSchema);

export default Car;
