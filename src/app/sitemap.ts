import { getAppUrl } from "@/lib/app-url";
import { getAvailableCars } from "@/lib/cars";
import type { PublicCar } from "@/types/car";
import type { MetadataRoute } from "next";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();
  const cars = await getAvailableCars().catch((): PublicCar[] => []);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: baseUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${baseUrl}/cars`, changeFrequency: "daily", priority: 0.9 },
    {
      url: `${baseUrl}/ai-suggestion`,
      changeFrequency: "monthly",
      priority: 0.6,
    },
    { url: `${baseUrl}/about`, changeFrequency: "monthly", priority: 0.5 },
  ];

  const carRoutes: MetadataRoute.Sitemap = cars.map((car) => ({
    url: `${baseUrl}/cars/${car.id}`,
    changeFrequency: "weekly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...carRoutes];
}
