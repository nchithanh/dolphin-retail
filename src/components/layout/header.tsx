"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { withBasePath } from "@/lib/paths";

const NAV = [
  { href: "/", label: "Trang chủ" },
  { href: "/products/", label: "Sản phẩm" },
  { href: "/sourcing/", label: "Báo giá" },
  { href: "/orders/", label: "Tra cứu" },
  { href: "/policies/", label: "Chính sách" },
];

export function Header() {
  const { itemCount } = useCart();
  const { openCart, openSearch } = useUi();

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-[#f6f4f0]/92 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-3">
        <Link href="/" className="flex min-w-0 items-center gap-2.5">
          <Image
            src={withBasePath("/images/brand/logo.svg")}
            alt="Dolphin Retail"
            width={36}
            height={36}
            unoptimized
            className="h-9 w-9"
          />
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-[0.12em] text-navy">
              DOLPHIN RETAIL
            </span>
            <span className="hidden text-[11px] text-muted sm:block">
              SHOP SMART. SOURCE BETTER.
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-navy/80 transition hover:text-navy"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={openSearch}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full text-navy hover:bg-white"
            aria-label="Tìm sản phẩm"
          >
            <Search size={20} />
          </button>
          <button
            type="button"
            onClick={openCart}
            className="relative inline-flex h-11 w-11 items-center justify-center rounded-full text-navy hover:bg-white"
            aria-label="Mở giỏ hàng"
          >
            <ShoppingBag size={20} />
            {itemCount > 0 ? (
              <span className="absolute right-1 top-1 inline-flex min-w-5 items-center justify-center rounded-full bg-teal px-1 text-[11px] font-semibold text-white">
                {itemCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>
    </header>
  );
}
