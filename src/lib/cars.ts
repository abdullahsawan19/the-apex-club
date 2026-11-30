import { connectToDB } from "@/lib/db";
import Car, { type ICar } from "@/models/Car";
import type { PublicCar } from "@/types/car";
import mongoose from "mongoose";
import { unstable_cache } from "next/cache";
import { cache } from "react";

export const CARS_REVALIDATE_SECONDS = 60;

function serializeCar(car: ICar): PublicCar {
  return {
    id: String(car._id),
    name: car.name,
    brand: car.brand,
    horsepower: car.horsepower,
    transmission: car.transmission,
    driveType: car.driveType ?? "RWD",
    pricePerSession: car.pricePerSession,
    category: car.category,
    imageUrl: car.imageUrl,
    images: car.images ?? [],
    description: car.description ?? "",
    isAvailable: car.isAvailable,
  };
}

const loadAvailableCars = unstable_cache(
  async (): Promise<PublicCar[]> => {
    await connectToDB();

    const cars = await Car.find({ isAvailable: true })
      .sort({ brand: 1, name: 1 })
      .lean<ICar[]>();

    return cars.map(serializeCar);
  },
  ["available-cars"],
  { revalidate: CARS_REVALIDATE_SECONDS, tags: ["cars"] },
);

const loadCarById = unstable_cache(
  async (id: string): Promise<PublicCar | null> => {
    await connectToDB();

    const car = await Car.findById(id).lean<ICar | null>();

    return car ? serializeCar(car) : null;
  },
  ["car-by-id"],
  { revalidate: CARS_REVALIDATE_SECONDS, tags: ["cars"] },
);

export function getAvailableCars(): Promise<PublicCar[]> {
  return loadAvailableCars();
}

export const getCarById = cache(
  async (id: string): Promise<PublicCar | null> => {
    if (!mongoose.isValidObjectId(id)) return null;

    return loadCarById(id);
  },
);
