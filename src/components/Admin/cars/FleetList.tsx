import { connectToDB } from "@/lib/db";
import Car, { type ICar } from "@/models/Car";
import FleetExplorer, { type SerializedCar } from "./FleetExplorer";

export default async function FleetList() {
  await connectToDB();
  const cars = await Car.find({}).sort({ createdAt: -1 }).lean<ICar[]>();

  const serializedCars: SerializedCar[] = cars.map((car) => ({
    id: String(car._id),
    slug: car.slug ?? "",
    name: car.name,
    brand: car.brand,
    horsepower: car.horsepower,
    transmission: car.transmission,
    driveType: car.driveType ?? "RWD",
    pricePerSession: car.pricePerSession,
    category: car.category,
    imageUrl: car.imageUrl,
    isAvailable: car.isAvailable,
  }));

  return <FleetExplorer cars={serializedCars} />;
}
