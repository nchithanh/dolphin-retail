"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { GitCompare, Menu, Phone, ShoppingBag } from "lucide-react";
import { company, FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { formatVnd } from "@/lib/format";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { SkuSearch } from "@/components/search/sku-search";
import { cn } from "@/lib/cn";

const NAV_LINKS = [
  { href: "/products/?channel=domestic", match: "/products", label: "Hàng có sẵn" },
  { href: "/global-order/", match: "/global-order", label: "Đặt hộ Amazon" },
  { href: "/sourcing/", match: "/sourcing", label: "Báo giá B2B" },
  { href: "/services/", match: "/services", label: "Dịch vụ" },
];

function isTrackActive(match: string, pathname: string, channel: string | null) {
  if (match === "/products") {
    return pathname.startsWith("/products") && channel === "domestic";
  }
  return pathname.startsWith(match);
}

function TrackLinks({
  channel,
  variant,
}: {
  channel: string | null;
  variant: "desktop" | "tablet";
}) {
  const pathname = usePathname();
  return (
    <>
      {NAV_LINKS.map((item) => {
        const active = isTrackActive(item.match, pathname, channel);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              variant === "desktop"
                ? "inline-flex min-h-10 items-center px-3 text-[13px] font-semibold"
                : "inline-flex min-h-11 shrink-0 items-center px-3 text-[13px] font-semibold",
              active
                ? "border-b-2 border-brand bg-tint text-brand-deep"
                : variant === "desktop"
                  ? "text-foreground hover:bg-tint"
                  : "text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function TrackLinksWithSearch({ variant }: { variant: "desktop" | "tablet" }) {
  const searchParams = useSearchParams();
  return <TrackLinks channel={searchParams.get("channel")} variant={variant} />;
}

function TrackNav({ variant }: { variant: "desktop" | "tablet" }) {
  return (
    <Suspense fallback={<TrackLinks channel={null} variant={variant} />}>
      <TrackLinksWithSearch variant={variant} />
    </Suspense>
  );
}

export function Header() {
  const { itemCount } = useCart();
  const { slugs, openCompare } = useCompare();
  const { openCart, openMenu } = useUi();

  return (
    <>
      <div className="bg-midnight text-white">
        <div className="container-page flex min-h-8 items-center justify-between gap-3 py-2 text-xs">
          <p className="font-medium lg:hidden">
            Miễn phí giao từ {formatVnd(FREE_SHIPPING_THRESHOLD)}
          </p>
          <p className="hidden min-w-0 font-medium lg:block">
            DOLPHIN MART · Vận hành bởi Dolphin Software · Miễn phí giao nội địa từ{" "}
            {formatVnd(FREE_SHIPPING_THRESHOLD)}
          </p>
          <div className="hidden shrink-0 items-center gap-4 md:flex">
            <Link href="/orders/" className="text-white/90 hover:text-white">
              Tra cứu đơn
            </Link>
            <Link href="/policies/" className="text-white/90 hover:text-white">
              Chính sách
            </Link>
            <a
              href={company.zaloUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold"
            >
              <Phone size={14} />
              Hotline / Zalo: {company.phone} (8:00–21:00)
            </a>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="container-page flex min-h-[56px] min-w-0 items-center gap-2 py-2 md:gap-3">
          <button
            type="button"
            onClick={openMenu}
            className="inline-flex h-11 w-11 items-center justify-center text-foreground hover:bg-tint lg:hidden"
            aria-label="Mở menu"
          >
            <Menu size={20} />
          </button>
          <BrandLockup size="md" />

          <div className="hidden min-w-0 flex-1 md:flex">
            <SkuSearch variant="header" inputId="header-sku-search" />
          </div>

          <nav className="ml-auto hidden items-center gap-1 lg:flex" aria-label="Điều hướng chính">
            <TrackNav variant="desktop" />
          </nav>

          <div className="ml-auto flex shrink-0 items-center gap-1 lg:ml-0">
            <button
              type="button"
              onClick={openCompare}
              className="relative hidden h-11 items-center gap-1 border border-[var(--color-border-strong)] px-3 text-[13px] font-semibold hover:bg-tint md:inline-flex"
              aria-label="So sánh sản phẩm"
            >
              <GitCompare size={16} />
              So sánh
              {slugs.length > 0 ? (
                <span className="tabular-nums inline-flex min-w-5 items-center justify-center bg-brand px-1 text-xs font-bold text-white">
                  {slugs.length}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-11 min-w-11 items-center justify-center gap-1 border border-[var(--color-border-strong)] px-2 text-[13px] font-semibold hover:bg-tint sm:px-3"
              aria-label="Mở giỏ hàng nội địa"
            >
              <ShoppingBag size={18} />
              <span className="hidden sm:inline">Giỏ</span>
              {itemCount > 0 ? (
                <span className="tabular-nums inline-flex min-w-5 items-center justify-center bg-brand px-1 text-xs font-bold text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>

      <div className="border-b border-line bg-white px-4 pb-2 md:hidden">
        <SkuSearch variant="header" inputId="mobile-header-sku-search" />
      </div>

      <nav
        className="hidden border-b border-line bg-[var(--color-bg)] md:block lg:hidden"
        aria-label="Điều hướng tablet"
      >
        <div className="container-page flex items-center gap-1 overflow-x-auto py-1.5">
          <TrackNav variant="tablet" />
          <Link
            href="/orders/"
            className="ml-auto inline-flex min-h-11 shrink-0 items-center px-3 text-[13px] font-semibold text-muted"
          >
            Tra cứu đơn
          </Link>
        </div>
      </nav>
    </>
  );
}
