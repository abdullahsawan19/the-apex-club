import { CarFront } from "lucide-react";
import Image from "next/image";

interface CarImageProps {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}

export default function CarImage({
  src,
  alt,
  sizes,
  priority = false,
  className = "",
}: CarImageProps) {
  if (!src) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground">
        <CarFront className="size-10" />
      </div>
    );
  }

  const isLocalRaster = src.startsWith("/") && !src.endsWith(".svg");

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={!isLocalRaster}
      className={`object-cover ${className}`}
    />
  );
}
