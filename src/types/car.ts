import type {
  CarCategory,
  CarDriveType,
  CarTransmission,
} from "@/lib/validations/car";

export interface PublicCar {
  id: string;
  name: string;
  brand: string;
  horsepower: number;
  transmission: CarTransmission;
  driveType: CarDriveType;
  pricePerSession: number;
  category: CarCategory;
  imageUrl: string;
  images: string[];
  description: string;
  isAvailable: boolean;
}
