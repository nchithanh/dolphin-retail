"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { GitCompare, Search, ShoppingBag } from "lucide-react";
import { categories } from "@/data/categories";
import { company } from "@/data/company";
import { useCart } from "@/context/cart-context";
import { useCompare } from "@/context/compare-context";
import { useUi } from "@/context/ui-context";
import { BrandLockup } from "@/components/brand/brand-lockup";

const NAV_LINKS = [
  { href: "/products/", label: "Catalog SKU" },
  { href: "/global-order/", label: "Đặt hộ Amazon" },
  { href: "/sourcing/", label: "Báo giá B2B" },
  { href: "/orders/", label: "Tra cứu đơn" },
  { href: "/policies/", label: "Chính sách" },
];

export function Header() {
  const { itemCount } = useCart();
  const { slugs, openCompare } = useCompare();
  const { openCart, openSearch } = useUi();
  const router = useRouter();
  const [query, setQuery] = useState("");

  function onSearch(event: FormEvent) {
    event.preventDefault();
    const q = query.trim();
    router.push(q ? `/products/?q=${encodeURIComponent(q)}` : "/products/");
  }

  return (
    <div className="sticky top-0 z-40">
      <div className="bg-midnight text-white">
        <div className="container-page flex min-h-8 items-center justify-between gap-3 py-1.5 text-[11px]">
          <p className="min-w-0 truncate font-medium">
            DOLPHIN MART · vận hành bởi Dolphin Software · Hotline/Zalo {company.phone}
          </p>
          <div className="hidden shrink-0 items-center gap-3 sm:flex">
            <Link href="/orders/" className="text-white/80 hover:text-white">
              Tra cứu đơn
            </Link>
            <a href={company.zaloUrl} target="_blank" rel="noreferrer" className="text-white/80 hover:text-white">
              Zalo {company.zalo}
            </a>
          </div>
        </div>
      </div>

      <header className="border-b border-line bg-white">
        <div className="container-page flex min-h-[56px] items-center gap-3 py-2">
          <BrandLockup size="sm" />

          <form onSubmit={onSearch} className="hidden min-w-0 flex-1 md:flex">
            <label className="sr-only" htmlFor="header-sku-search">
              Tìm SKU hoặc tên hàng
            </label>
            <div className="flex w-full min-w-0 border border-line bg-white">
              <input
                id="header-sku-search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Tìm SKU, tên hàng, quy cách..."
                className="min-h-10 min-w-0 flex-1 px-3 text-sm outline-none"
              />
              <button
                type="submit"
                className="inline-flex min-h-10 items-center gap-1 bg-brand px-3 text-sm font-semibold text-white"
              >
                <Search size={15} />
                Tìm
              </button>
            </div>
          </form>

          <nav className="ml-auto hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-2 py-2 text-[13px] font-medium text-muted hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 md:ml-0">
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-tint md:hidden"
              aria-label="Tìm sản phẩm"
            >
              <Search size={18} />
            </button>
            <button
              type="button"
              onClick={openCompare}
              className="relative inline-flex h-10 items-center gap-1 px-2 text-foreground hover:bg-tint"
              aria-label="So sánh sản phẩm"
            >
              <GitCompare size={18} />
              <span className="hidden text-xs font-semibold sm:inline">So sánh</span>
              {slugs.length > 0 ? (
                <span className="tabular-nums absolute right-0 top-0 inline-flex min-w-4 items-center justify-center bg-brand px-1 text-[10px] font-semibold text-white">
                  {slugs.length}
                </span>
              ) : null}
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-10 w-10 items-center justify-center text-foreground hover:bg-tint"
              aria-label="Mở giỏ hàng nội địa"
            >
              <ShoppingBag size={18} />
              {itemCount > 0 ? (
                <span className="tabular-nums absolute right-1 top-1 inline-flex min-w-4 items-center justify-center bg-brand px-1 text-[10px] font-semibold text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>

        <div className="border-t border-line bg-mist">
          <div className="container-page flex gap-1 overflow-x-auto py-1.5">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/products/?category=${category.slug}`}
                className="shrink-0 border border-line bg-white px-2.5 py-1 text-[12px] font-medium text-foreground hover:border-brand"
              >
                {category.shortName}
              </Link>
            ))}
            <Link
              href="/products/"
              className="shrink-0 border border-line bg-white px-2.5 py-1 text-[12px] font-medium text-brand"
            >
              Tất cả SKU
            </Link>
          </div>
        </div>
      </header>
    </div>
  );
}
