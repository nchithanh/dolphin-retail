import Image from "next/image";
import { productImageSrc } from "@/lib/paths";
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
      width={800}
      height={800}
      unoptimized
      priority={priority}
      className={cn("h-full w-full object-cover", className)}
    />
  );
}
