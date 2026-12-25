"use client";

import Image from "next/image";
import Link from "next/link";
import { MessageCircle, Search, ShoppingBag } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { useUi } from "@/context/ui-context";
import { withBasePath } from "@/lib/paths";

const NAV = [
  { href: "/#danh-muc", label: "Danh mục" },
  { href: "/products/", label: "Sản phẩm" },
  { href: "/sourcing/", label: "Đặt hàng / B2B" },
  { href: "/orders/", label: "Tra cứu đơn" },
  { href: "/policies/", label: "Chính sách" },
];

export function Header() {
  const { itemCount } = useCart();
  const { openCart, openSearch, openZalo } = useUi();

  return (
    <div className="sticky top-0 z-40">
      <div className="bg-navy px-4 py-2 text-center text-[11px] font-medium tracking-[0.04em] text-white sm:text-xs">
        <span className="sm:hidden">Bán lẻ trực tiếp · B2B · Giao toàn quốc</span>
        <span className="hidden sm:inline">
          Dolphin Retail · Bán lẻ trực tiếp & cung ứng B2B trọn gói · Không qua trung
          gian · Giao toàn quốc
        </span>
      </div>
      <header className="border-b border-line bg-[#FAFAF8]/95 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <Image
              src={withBasePath("/images/brand/logo.svg")}
              alt="Dolphin Retail"
              width={32}
              height={32}
              unoptimized
              className="h-8 w-8"
            />
            <span className="truncate text-[13px] font-bold tracking-[0.16em] text-navy">
              DOLPHIN RETAIL
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-[13px] font-medium text-muted transition hover:text-navy"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={openZalo}
              className="inline-flex h-11 w-11 items-center justify-center text-navy hover:bg-stone md:hidden"
              aria-label="Tư vấn Zalo"
            >
              <MessageCircle size={20} />
            </button>
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex h-11 w-11 items-center justify-center text-navy hover:bg-stone"
              aria-label="Tìm sản phẩm"
            >
              <Search size={20} />
            </button>
            <button
              type="button"
              onClick={openCart}
              className="relative inline-flex h-11 w-11 items-center justify-center text-navy hover:bg-stone"
              aria-label="Mở giỏ hàng"
            >
              <ShoppingBag size={20} />
              {itemCount > 0 ? (
                <span className="absolute right-1 top-1 inline-flex min-w-5 items-center justify-center bg-navy px-1 text-[11px] font-semibold text-white">
                  {itemCount}
                </span>
              ) : null}
            </button>
          </div>
        </div>
      </header>
    </div>
  );
}
