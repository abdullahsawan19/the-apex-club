import { compressImageFile } from "@/lib/compressImage";

export interface CarImageItem {
  id: string;
  src: string;
  file: File | null;
}

export interface ResolvedCarImages {
  imageUrl: string;
  images: string[];
}

function createId(): string {
  return crypto.randomUUID();
}

export function pathsToItems(paths: string[]): CarImageItem[] {
  return paths
    .filter((path) => path.length > 0)
    .map((path) => ({ id: createId(), src: path, file: null }));
}

export async function filesToItems(files: File[]): Promise<CarImageItem[]> {
  const items: CarImageItem[] = [];

  for (const file of files) {
    if (!file.type.startsWith("image/")) continue;

    const compressed = await compressImageFile(file, {
      maxWidth: 1600,
      maxHeight: 1200,
      quality: 0.82,
      mimeType: "image/webp",
    });

    items.push({
      id: createId(),
      src: URL.createObjectURL(compressed),
      file: compressed,
    });
  }

  return items;
}

export function releaseItem(item: CarImageItem): void {
  if (item.file) URL.revokeObjectURL(item.src);
}

export async function resolveCarImages(
  items: CarImageItem[],
  mainId: string | null,
  label: string,
): Promise<ResolvedCarImages> {
  const pending = items.filter((item) => item.file !== null);
  let uploadedPaths: string[] = [];

  if (pending.length > 0) {
    const formData = new FormData();
    formData.append("label", label);

    for (const item of pending) {
      formData.append("files", item.file as File);
    }

    const res = await fetch("/api/admin/car-images", {
      method: "POST",
      body: formData,
    });
    const data = await res.json();

    if (!res.ok) {
      throw new Error(data?.error || "Failed to upload images.");
    }

    uploadedPaths = data.paths as string[];

    if (uploadedPaths.length !== pending.length) {
      throw new Error("The upload response was incomplete. Please try again.");
    }
  }

  let cursor = 0;
  const finalSources = items.map((item) =>
    item.file ? uploadedPaths[cursor++] : item.src,
  );

  const mainIndex = Math.max(
    0,
    items.findIndex((item) => item.id === mainId),
  );

  return {
    imageUrl: finalSources[mainIndex],
    images: finalSources.filter(
      (source, index) => index !== mainIndex && !source.startsWith("data:"),
    ),
  };
}
