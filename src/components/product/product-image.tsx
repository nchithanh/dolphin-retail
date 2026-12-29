"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { editorialImageSrc, productImageSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";

type ProductImageProps = {
  fileName?: string;
  alt: string;
  className?: string;
  priority?: boolean;
};

function Placeholder({ alt, className }: { alt: string; className?: string }) {
  return (
    <div
      className={cn(
        "flex h-full w-full flex-col items-center justify-center gap-2 bg-[var(--color-surface-subtle)] px-3 text-center text-xs font-semibold text-muted",
        className,
      )}
      role="img"
      aria-label={alt}
    >
      <ImageOff size={22} aria-hidden />
      <span>Ảnh đang được cập nhật</span>
    </div>
  );
}

export function ProductImage({
  fileName,
  alt,
  className,
  priority = false,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);
  if (!fileName || failed) {
    return <Placeholder alt={`${alt}. Ảnh đang được cập nhật`} className={className} />;
  }
  return (
    <Image
      src={productImageSrc(fileName)}
      alt={alt}
      width={900}
      height={900}
      unoptimized
      priority={priority}
      onError={() => setFailed(true)}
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
