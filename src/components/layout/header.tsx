"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { GitCompare, Menu, ShoppingBag } from "lucide-react";
import { company } from "@/data/company";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { BrandLockup } from "@/components/brand/brand-lockup";
import { SkuSearch } from "@/components/search/sku-search";
import { cn } from "@/lib/cn";
import { MENU_BUTTON_ID, MENU_PANEL_ID } from "@/lib/layout";

const NAV_LINKS = [
  { href: "/products/?channel=domestic", match: "/products", label: "Hàng có sẵn" },
  { href: "/global-order/", match: "/global-order", label: "Đặt hộ Amazon" },
  { href: "/sourcing/", match: "/sourcing", label: "Báo giá B2B" },
  { href: "/services/", match: "/services", label: "Dịch vụ" },
];

const SUPPORT_LINKS = [
  { href: "/orders/", label: "Tra cứu đơn" },
  { href: "/policies/", label: "Chính sách" },
];

const NAV_ITEM =
  "min-h-11 shrink-0 items-center border-b-2 px-3 text-sm font-semibold hover:bg-tint hover:text-brand-deep active:bg-[var(--color-brand-border)]";

const HEADER_BUTTON =
  "h-11 min-w-11 items-center justify-center gap-1 rounded-[4px] border border-[var(--color-control-border)] px-2 text-sm font-semibold hover:border-brand hover:bg-tint active:bg-[var(--color-brand-border)]";

function isTrackActive(match: string, pathname: string, channel: string | null) {
  if (match === "/products") {
    return pathname.startsWith("/products") && channel === "domestic";
  }
  return pathname.startsWith(match);
}

function TrackLinks({ channel }: { channel: string | null }) {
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
              NAV_ITEM,
              "inline-flex",
              active ? "border-brand text-brand-deep" : "border-transparent text-foreground",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function TrackLinksWithSearch() {
  const searchParams = useSearchParams();
  return <TrackLinks channel={searchParams.get("channel")} />;
}

function SupportLinks() {
  const pathname = usePathname();
  return (
    <>
      {SUPPORT_LINKS.map((item, index) => {
        const active = pathname.startsWith(item.href.replace(/\/$/, ""));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              NAV_ITEM,
              "hidden lg:inline-flex",
              index === 0 && "ml-auto",
              active ? "border-brand text-brand-deep" : "border-transparent text-muted",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </>
  );
}

function CountBadge({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span className="tabular-nums inline-flex min-w-5 items-center justify-center rounded-[4px] bg-brand px-1 text-xs font-bold text-white">
      {value}
    </span>
  );
}

export function Header() {
  const { itemCount } = useCart();
  const { slugs, openCompare } = useCompare();
  const { openCart, openMenu, menuOpen } = useUi();

  // `contents` giữ landmark <header> mà hàng đầu vẫn sticky theo cả trang.
  return (
    <header className="contents">
      <div className="sticky top-0 z-40 border-b border-line bg-white">
        <div className="shell flex min-h-16 min-w-0 items-center gap-2 py-2 lg:gap-6">
          <BrandLockup size="md" />

          <div className="hidden min-w-0 flex-1 lg:flex">
            <SkuSearch variant="header" inputId="header-sku-search" />
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-0">
            <button
              type="button"
              onClick={openCompare}
              className={cn(HEADER_BUTTON, "hidden md:inline-flex md:px-3")}
              aria-label={`So sánh sản phẩm, đang chọn ${slugs.length}`}
            >
              <GitCompare size={16} aria-hidden />
              So sánh
              <CountBadge value={slugs.length} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className={cn(HEADER_BUTTON, "inline-flex md:px-3")}
              aria-label={`Mở giỏ hàng nội địa, ${itemCount} sản phẩm`}
            >
              <ShoppingBag size={18} aria-hidden />
              <span className="hidden md:inline">Giỏ</span>
              <CountBadge value={itemCount} />
            </button>
            <a
              href={`tel:${company.phone.replace(/\s/g, "")}`}
              className="hidden min-h-11 items-center whitespace-nowrap pl-2 text-sm font-semibold hover:text-brand-ink hover:underline lg:inline-flex"
            >
              Hotline {company.phone}
            </a>
            <button
              type="button"
              id={MENU_BUTTON_ID}
              onClick={openMenu}
              className={cn(HEADER_BUTTON, "inline-flex md:px-3 lg:hidden")}
              aria-label="Mở menu"
              aria-haspopup="dialog"
              aria-expanded={menuOpen}
              aria-controls={menuOpen ? MENU_PANEL_ID : undefined}
            >
              <Menu size={20} aria-hidden />
              <span className="hidden md:inline">Menu</span>
            </button>
          </div>
        </div>
      </div>

      <div className="border-b border-line bg-white lg:hidden">
        <div className="shell py-2">
          <SkuSearch variant="header" inputId="mobile-header-sku-search" />
        </div>
      </div>

      <nav
        className="hidden border-b border-line bg-white md:block"
        aria-label="Điều hướng chính"
      >
        <div className="shell">
          <div className="-mx-3 flex items-center">
            <Suspense fallback={<TrackLinks channel={null} />}>
              <TrackLinksWithSearch />
            </Suspense>
            <SupportLinks />
          </div>
        </div>
      </nav>
    </header>
  );
}
