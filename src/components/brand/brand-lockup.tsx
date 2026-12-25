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
  sm: { logo: 36, word: "text-[12px]", sub: "text-[10px]" },
  md: { logo: 44, word: "text-[13px]", sub: "text-[10px]" },
  lg: { logo: 56, word: "text-base", sub: "text-[11px]" },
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
        alt="Dolphin"
        width={scale.logo}
        height={scale.logo}
        unoptimized
        className="h-auto w-auto object-contain"
        style={{ width: scale.logo, height: scale.logo }}
      />
      <span className="min-w-0 leading-none">
        <span
          className={cn(
            "block truncate font-bold tracking-[0.16em]",
            scale.word,
            tone === "dark" ? "text-white" : "text-foreground",
          )}
        >
          DOLPHIN
        </span>
        {showRetail ? (
          <span
            className={cn(
              "mt-1 block truncate font-medium tracking-[0.22em]",
              scale.sub,
              tone === "dark" ? "text-white/70" : "text-brand",
            )}
          >
            RETAIL
          </span>
        ) : null}
      </span>
    </span>
  );

  if (!href) return content;
  return (
    <Link href={href} className="min-w-0" aria-label="DOLPHIN RETAIL">
      {content}
    </Link>
  );
}
