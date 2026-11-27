import Car from "@/models/Car";

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/**
 * Builds a slug from brand + name and makes sure it's unique
 * ("porsche-911", "porsche-911-2", ...).
 */
export async function generateUniqueCarSlug(
  brand: string,
  name: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(`${brand} ${name}`) || "car";
  let candidate = base;
  let counter = 2;

  while (
    await Car.exists({
      slug: candidate,
      ...(excludeId ? { _id: { $ne: excludeId } } : {}),
    })
  ) {
    candidate = `${base}-${counter}`;
    counter += 1;
  }

  return candidate;
}
