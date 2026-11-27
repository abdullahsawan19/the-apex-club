import CarEditorForm, {
  type EditableCarData,
} from "@/components/Admin/[carId]/CarEditorForm";
import { connectToDB } from "@/lib/db";
import Car, { type ICar } from "@/models/Car";
import { ArrowLeft } from "lucide-react";
import mongoose from "mongoose";
import Link from "next/link";
import { notFound } from "next/navigation";

interface CarDetailsPageProps {
  params: Promise<{ carId: string }>;
}

export default async function AdminCarDetailsPage({
  params,
}: CarDetailsPageProps) {
  const { carId } = await params;

  if (!mongoose.isValidObjectId(carId)) {
    notFound();
  }

  await connectToDB();
  const car = await Car.findById(carId).lean<ICar | null>();

  if (!car) {
    notFound();
  }

  const initialCar: EditableCarData = {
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
    images: car.images ?? [],
    description: car.description ?? "",
    isAvailable: car.isAvailable,
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <Link
            href="/admin/cars"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-2"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Fleet</span>
          </Link>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {initialCar.brand} {initialCar.name}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Update vehicle specifications, images, availability, or remove it
            from the fleet.
          </p>
        </div>
      </div>

      <CarEditorForm initialCar={initialCar} />
    </div>
  );
}
