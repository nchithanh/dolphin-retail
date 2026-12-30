import Image from "next/image";
import Link from "next/link";
import { brandLogoSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";

type BrandLockupProps = {
  href?: string;
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showRetail?: boolean;
  className?: string;
};

const SIZE = {
  sm: { logo: 30, word: "text-sm", sub: "text-xs" },
  md: { logo: 36, word: "text-base", sub: "text-xs" },
  lg: { logo: 42, word: "text-base", sub: "text-xs" },
};

export function BrandLockup({
  href = "/",
  tone = "light",
  size = "md",
  showRetail = true,
  className,
}: BrandLockupProps) {
  const scale = SIZE[size];
  const content = (
    <span className={cn("flex min-w-0 items-center gap-2.5", className)}>
      <Image
        src={brandLogoSrc()}
        alt=""
        width={scale.logo}
        height={scale.logo}
        unoptimized
        priority
        className="h-auto w-auto object-contain"
        style={{ width: scale.logo, height: scale.logo }}
      />
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-extrabold tracking-[0.02em]",
            scale.word,
            tone === "dark" ? "text-white" : "text-foreground",
          )}
        >
          DOLPHIN MART
        </span>
        {showRetail ? (
          <span
            className={cn(
              "mt-0.5 block font-medium",
              scale.sub,
              tone === "dark" ? "text-white/80" : "text-brand-deep",
            )}
          >
            vận hành bởi Dolphin Software
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="inline-flex min-h-11 min-w-0 items-center">
      {content}
      <span className="sr-only">, về trang chủ</span>
    </Link>
  );
}
