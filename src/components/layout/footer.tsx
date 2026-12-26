"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { company } from "@/data/company";
import { cn } from "@/lib/cn";
import { useCompare } from "@/context/compare-context";
import { BrandLockup } from "@/components/brand/brand-lockup";

export function Footer() {
  const pathname = usePathname();
  const { slugs } = useCompare();
  const compareOpen = slugs.length > 0;
  const onProductPage =
    pathname.startsWith("/products/") &&
    pathname !== "/products/" &&
    pathname !== "/products";

  return (
    <footer
      className={cn(
        "border-t border-line bg-midnight text-white",
        compareOpen ? "md:pb-20" : "md:pb-8",
        onProductPage
          ? compareOpen
            ? "pb-[calc(220px+env(safe-area-inset-bottom))]"
            : "pb-[calc(168px+env(safe-area-inset-bottom))]"
          : compareOpen
            ? "pb-[calc(136px+env(safe-area-inset-bottom))]"
            : "pb-[calc(88px+env(safe-area-inset-bottom))]",
      )}
    >
      <div className="container-page grid min-w-0 gap-8 py-8 md:grid-cols-4">
        <div className="min-w-0 md:col-span-2">
          <BrandLockup tone="dark" />
          <p className="mt-3 text-sm text-white/75">{company.retailLockup}</p>
          <p className="mt-2 max-w-md text-sm leading-6 text-white/70">
            Catalog tiện ích B2B/B2C: hàng nội địa giao nhanh, đặt hộ Amazon 2–4 tuần
            và báo giá vật tư nhà máy. MST {company.taxCode}.
          </p>
          <p className="mt-3 text-sm text-white/70">
            Người đại diện: {company.representative}
            <br />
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
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
            Mua sắm
          </p>
          <div className="mt-3 flex flex-col gap-1.5 text-sm text-white/80">
            <Link href="/products/">Catalog SKU</Link>
            <Link href="/global-order/">Đặt hộ Amazon</Link>
            <Link href="/sourcing/">Báo giá B2B</Link>
            <Link href="/orders/">Tra cứu đơn hàng</Link>
            <Link href="/cart/">Giỏ hàng nội địa</Link>
            <a href={company.zaloUrl} target="_blank" rel="noreferrer">
              Zalo {company.zalo}
            </a>
          </div>
        </div>
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/55">
            Thông tin
          </p>
          <div className="mt-3 flex flex-col gap-1.5 text-sm text-white/80">
            <Link href="/policies/">Chính sách & pháp lý</Link>
            <Link href="/policies/shipping/">Giao hàng</Link>
            <Link href="/policies/returns/">Đổi trả</Link>
            <Link href="/policies/privacy/">Bảo mật</Link>
            <Link href="/policies/company/">Thông tin doanh nghiệp</Link>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-1 py-3 text-xs text-white/60 md:flex-row md:justify-between">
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
