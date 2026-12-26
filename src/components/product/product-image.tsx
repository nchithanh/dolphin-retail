import Image from "next/image";
import { editorialImageSrc, productImageSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";

type ProductImageProps = {
  fileName: string;
  alt: string;
  className?: string;
  priority?: boolean;
};

export function ProductImage({
  fileName,
  alt,
  className,
  priority = false,
}: ProductImageProps) {
  return (
    <Image
      src={productImageSrc(fileName)}
      alt={alt}
      width={900}
      height={900}
      unoptimized
      priority={priority}
      className={cn("h-full w-full max-w-full object-cover", className)}
    />
  );
}

type EditorialImageProps = {
  fileName: string;
  alt: string;
  className?: string;
  priority?: boolean;
  width?: number;
  height?: number;
};

export function EditorialImage({
  fileName,
  alt,
  className,
  priority = false,
  width = 1152,
  height = 864,
}: EditorialImageProps) {
  return (
    <Image
      src={editorialImageSrc(fileName)}
      alt={alt}
      width={width}
      height={height}
      unoptimized
      priority={priority}
      className={cn("h-full w-full max-w-full object-cover", className)}
    />
  );
}
