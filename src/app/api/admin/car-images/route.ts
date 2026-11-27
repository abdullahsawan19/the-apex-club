import { auth } from "@/auth";
import { slugify } from "@/lib/slug";
import { MAX_CAR_IMAGES } from "@/lib/validations/car";
import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";

const MAX_FILE_BYTES = 6 * 1024 * 1024;

type DetectedType = "webp" | "jpg" | "png";

function detectImageType(bytes: Uint8Array): DetectedType | null {
  const isWebp =
    bytes.length > 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (isWebp) return "webp";

  const isJpeg =
    bytes.length > 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff;

  if (isJpeg) return "jpg";

  const isPng =
    bytes.length > 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47;

  if (isPng) return "png";

  return null;
}

export async function POST(req: NextRequest) {
  try {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        {
          error:
            "Image uploads only work in local development. Add the images locally, then commit and push them to GitHub.",
        },
        { status: 403 },
      );
    }

    const session = await auth();

    if (!session?.user) {
      return NextResponse.json(
        { error: "Unauthorized. Please sign in first." },
        { status: 401 },
      );
    }

    if (session.user.role !== "Admin") {
      return NextResponse.json(
        { error: "Forbidden. Admin access required." },
        { status: 403 },
      );
    }

    const formData = await req.formData();
    const label = String(formData.get("label") ?? "");
    const files = formData
      .getAll("files")
      .filter((entry): entry is File => entry instanceof File);

    if (files.length === 0) {
      return NextResponse.json(
        { error: "No images were uploaded." },
        { status: 400 },
      );
    }

    if (files.length > MAX_CAR_IMAGES) {
      return NextResponse.json(
        { error: `You can upload up to ${MAX_CAR_IMAGES} images at once.` },
        { status: 400 },
      );
    }

    const prepared: { bytes: Uint8Array; extension: DetectedType }[] = [];

    for (const file of files) {
      if (file.size > MAX_FILE_BYTES) {
        return NextResponse.json(
          { error: "Each image must be 6 MB or smaller." },
          { status: 413 },
        );
      }

      const bytes = new Uint8Array(await file.arrayBuffer());
      const extension = detectImageType(bytes);

      if (!extension) {
        return NextResponse.json(
          { error: "Only JPG, PNG and WebP images are allowed." },
          { status: 400 },
        );
      }

      prepared.push({ bytes, extension });
    }

    const baseName = slugify(label) || "car";
    const directory = path.join(process.cwd(), "public", "cars");
    await mkdir(directory, { recursive: true });

    const paths: string[] = [];

    for (const item of prepared) {
      const fileName = `${baseName}-${randomUUID().slice(0, 8)}.${item.extension}`;
      await writeFile(path.join(directory, fileName), item.bytes);
      paths.push(`/cars/${fileName}`);
    }

    return NextResponse.json({ paths }, { status: 201 });
  } catch (error) {
    console.error("POST /api/admin/car-images error:", error);
    return NextResponse.json(
      { error: "Failed to save the images." },
      { status: 500 },
    );
  }
}
