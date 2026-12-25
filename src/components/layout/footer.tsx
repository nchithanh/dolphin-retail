"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { company } from "@/data/company";
import { cn } from "@/lib/cn";

export function Footer() {
  const pathname = usePathname();
  const onProductPage =
    pathname.startsWith("/products/") &&
    pathname !== "/products/" &&
    pathname !== "/products";

  return (
    <footer
      className={cn(
        "border-t border-line bg-navy text-white md:pb-10",
        onProductPage
          ? "pb-[calc(188px+env(safe-area-inset-bottom))]"
          : "pb-[calc(88px+env(safe-area-inset-bottom))]",
      )}
    >
      <div className="container-page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-sm font-bold tracking-[0.16em]">DOLPHIN RETAIL</p>
          <p className="mt-2 text-sm text-white/70">{company.tagline}</p>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/75">
            Cửa hàng bán lẻ trực tiếp và cung ứng B2B. Một đầu mối từ sản phẩm
            tiêu dùng đến nguyên liệu nhà máy — không qua sàn trung gian.
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
            Mua sắm
          </p>
          <div className="mt-4 flex flex-col gap-2 text-sm text-white/80">
            <Link href="/products/">Tất cả sản phẩm</Link>
            <Link href="/sourcing/">Đặt hàng / B2B</Link>
            <Link href="/orders/">Tra cứu đơn hàng</Link>
            <Link href="/cart/">Giỏ hàng</Link>
            <a href={company.zaloUrl} target="_blank" rel="noreferrer">
              Zalo {company.zalo}
            </a>
          </div>
        </div>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
            Thông tin
          </p>
          <div className="mt-4 flex flex-col gap-2 text-sm text-white/80">
            <Link href="/policies/">Chính sách & pháp lý</Link>
            <Link href="/policies/shipping/">Giao hàng</Link>
            <Link href="/policies/returns/">Đổi trả</Link>
            <Link href="/policies/privacy/">Bảo mật</Link>
            <Link href="/policies/company/">Thông tin doanh nghiệp</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-4 pr-16 text-xs text-white/60 md:flex-row md:justify-between md:pr-28">
          <p>
            {company.legalName} · MST {company.taxCode}
          </p>
          <p>
            {company.phone} · {company.email}
          </p>
        </div>
      </div>
    </footer>
  );
}
