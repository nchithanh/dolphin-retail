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
        "mt-16 border-t border-line bg-navy text-white md:pb-10",
        onProductPage
          ? "pb-[calc(156px+env(safe-area-inset-bottom))]"
          : "pb-[calc(88px+env(safe-area-inset-bottom))]",
      )}
    >
      <div className="container-page grid gap-8 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="text-sm font-bold tracking-[0.14em]">DOLPHIN RETAIL</p>
          <p className="mt-2 text-sm text-white/70">{company.tagline}</p>
          <p className="mt-4 max-w-md text-sm leading-6 text-white/75">
            Cửa hàng bán lẻ và nguồn hàng đa ngành cho khách cá nhân lẫn doanh
            nghiệp tại Việt Nam.
          </p>
        </div>
        <div>
          <p className="text-sm font-semibold">Mua sắm</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-white/75">
            <Link href="/products/">Tất cả sản phẩm</Link>
            <Link href="/sourcing/">Yêu cầu báo giá</Link>
            <Link href="/orders/">Tra cứu đơn hàng</Link>
            <Link href="/cart/">Giỏ hàng</Link>
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">Thông tin</p>
          <div className="mt-3 flex flex-col gap-2 text-sm text-white/75">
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
