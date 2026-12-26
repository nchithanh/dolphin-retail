"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { company } from "@/data/company";
import { brandLogoSrc } from "@/lib/paths";
import { cn } from "@/lib/cn";
import { BrandLockup } from "@/components/brand/brand-lockup";

export function Footer() {
  const pathname = usePathname();
  const onProductPage =
    pathname.startsWith("/products/") &&
    pathname !== "/products/" &&
    pathname !== "/products";

  return (
    <footer
      className={cn(
        "relative overflow-hidden bg-midnight text-white md:pb-10",
        onProductPage
          ? "pb-[calc(188px+env(safe-area-inset-bottom))]"
          : "pb-[calc(88px+env(safe-area-inset-bottom))]",
      )}
    >
      <Image
        src={brandLogoSrc()}
        alt=""
        width={220}
        height={220}
        unoptimized
        className="pointer-events-none absolute -right-8 bottom-8 h-40 w-40 opacity-10"
      />
      <div className="container-page relative grid min-w-0 gap-10 py-14 md:grid-cols-4">
        <div className="min-w-0 md:col-span-2">
          <BrandLockup tone="dark" />
          <p className="mt-4 text-sm text-white/70">{company.retailLockup}</p>
          <p className="mt-3 max-w-md text-sm leading-7 text-white/75">
            Cửa hàng bán lẻ trực tiếp và cung ứng B2B thuộc hệ sinh thái{" "}
            {company.parentBrand}. {company.parentTagline}.
          </p>
          <p className="mt-4 text-sm text-white/70">
            Hotline / Zalo {company.phone}
            <br />
            {company.email}
            <br />
            <a
              href={company.parentWebsite}
              target="_blank"
              rel="noreferrer"
              className="text-white/80 underline-offset-4 hover:underline"
            >
              {company.parentHost}
            </a>
          </p>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
            Mua sắm
          </p>
          <div className="mt-4 flex flex-col gap-2 text-sm text-white/80">
            <Link href="/products/">Sản phẩm nội địa</Link>
            <Link href="/global-order/">Đặt hộ quốc tế</Link>
            <Link href="/sourcing/">Báo giá B2B</Link>
            <Link href="/orders/">Tra cứu đơn hàng</Link>
            <Link href="/cart/">Giỏ hàng nội địa</Link>
            <a href={company.zaloUrl} target="_blank" rel="noreferrer">
              Zalo {company.zalo}
            </a>
          </div>
        </div>
        <div className="min-w-0">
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
      <div className="relative border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-4 pr-16 text-xs text-white/60 md:flex-row md:justify-between md:pr-28">
          <p>
            {company.legalName} · MST {company.taxCode} · {company.representative}
          </p>
          <p>
            {company.phone} · {company.email}
          </p>
        </div>
      </div>
    </footer>
  );
}
