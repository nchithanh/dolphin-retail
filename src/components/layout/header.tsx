"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

export function Header() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { slugs, openCompare } = useCompare();
  const { openCart, openMenu } = useUi();

  return (
    <div className="sticky top-0 z-40">
      <div className="bg-midnight text-white">
        <div className="container-page flex min-h-8 items-center justify-between gap-3 py-2 text-xs">
          <p className="min-w-0 truncate font-medium">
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

      <header className="border-b border-line bg-white">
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
            {NAV_LINKS.map((item) => {
              const active = pathname.startsWith(item.match);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-10 items-center px-3 text-[13px] font-semibold",
                    active
                      ? "border-b-2 border-brand bg-tint text-brand-deep"
                      : "text-foreground hover:bg-tint",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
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

        <div className="border-t border-line px-4 pb-2 md:hidden">
          <SkuSearch variant="header" inputId="mobile-header-sku-search" />
        </div>

        <nav
          className="hidden border-t border-line bg-[var(--color-bg)] md:block lg:hidden"
          aria-label="Điều hướng tablet"
        >
          <div className="container-page flex items-center gap-1 overflow-x-auto py-1.5">
            {NAV_LINKS.map((item) => {
              const active = pathname.startsWith(item.match);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "inline-flex min-h-11 shrink-0 items-center px-3 text-[13px] font-semibold",
                    active ? "border-b-2 border-brand bg-tint text-brand-deep" : "text-foreground",
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              href="/orders/"
              className="ml-auto inline-flex min-h-11 shrink-0 items-center px-3 text-[13px] font-semibold text-muted"
            >
              Tra cứu đơn
            </Link>
          </div>
        </nav>
      </header>
    </div>
  );
}
