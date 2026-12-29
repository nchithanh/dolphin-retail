"use client";

import Link from "next/link";
import { company } from "@/data/company";
import { useCompare } from "@/context/compare-context";
import { cn } from "@/lib/cn";

export function Footer() {
  const { slugs } = useCompare();
  const compareOpen = slugs.length > 0;

  return (
    <footer
      className={cn(
        "mt-10 bg-midnight text-white",
        compareOpen ? "pb-[calc(136px+env(safe-area-inset-bottom))] md:pb-20" : "pb-[calc(88px+env(safe-area-inset-bottom))] md:pb-8",
      )}
    >
      <div className="container-page grid min-w-0 gap-8 py-8 md:grid-cols-2 lg:grid-cols-4">
        <div className="min-w-0">
          <p className="text-base font-extrabold tracking-[0.02em]">DOLPHIN MART</p>
          <p className="mt-2 text-[13px] text-[var(--color-footer-muted)]">
            Vận hành bởi Dolphin Software · Cùng bạn băng qua mọi đại dương.
          </p>
          <p className="mt-3 text-xs leading-6 text-[var(--color-footer-muted)]">
            Đại diện: {company.representative}
            <br />
            MST: {company.taxCode} · ĐKKD: {company.businessLicense}
            <br />
            Địa chỉ & kho: {company.address}
          </p>
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-footer-muted)]">
            4 mảng hoạt động
          </p>
          <ul className="flex flex-col text-sm text-[#E5E3EB]">
            <li>
              <Link href="/products/?channel=domestic" className="inline-flex min-h-11 items-center">
                Hàng có sẵn nội địa (1–3 ngày)
              </Link>
            </li>
            <li>
              <Link href="/global-order/" className="inline-flex min-h-11 items-center">
                Đặt hộ Amazon & Quốc tế (2–4 tuần)
              </Link>
            </li>
            <li>
              <Link href="/sourcing/" className="inline-flex min-h-11 items-center">
                Báo giá B2B & Nhà máy (VAT)
              </Link>
            </li>
            <li>
              <Link href="/services/" className="inline-flex min-h-11 items-center">
                Dịch vụ đối tác — Spa & Giáo dục (Nội dung mẫu)
              </Link>
            </li>
          </ul>
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-footer-muted)]">
            Chính sách & Hỗ trợ
          </p>
          <ul className="flex flex-col text-sm text-[#E5E3EB]">
            <li>
              <Link href="/policies/shipping/" className="inline-flex min-h-11 items-center">
                Chính sách vận chuyển (miễn phí từ 499.000 ₫)
              </Link>
            </li>
            <li>
              <Link href="/policies/returns/" className="inline-flex min-h-11 items-center">
                Chính sách đổi trả
              </Link>
            </li>
            <li>
              <Link href="/policies/#dat-ho-quoc-te" className="inline-flex min-h-11 items-center">
                Điều khoản đặt hộ quốc tế
              </Link>
            </li>
            <li>
              <Link href="/orders/" className="inline-flex min-h-11 items-center">
                Tra cứu đơn hàng & bảo mật
              </Link>
            </li>
          </ul>
        </div>
        <div className="min-w-0">
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.08em] text-[var(--color-footer-muted)]">
            Liên hệ trực tiếp
          </p>
          <ul className="flex flex-col text-sm text-[#E5E3EB]">
            <li className="inline-flex min-h-11 items-center">
              Hotline / Zalo: <strong className="ml-1 whitespace-nowrap">{company.phone}</strong>
            </li>
            <li className="inline-flex min-h-11 items-center">Email: {company.email}</li>
            <li className="inline-flex min-h-11 items-center">Giờ làm việc: 8:00–21:00 (Thứ 2 – Chủ nhật)</li>
          </ul>
          <a
            href={company.zaloUrl}
            target="_blank"
            rel="noreferrer"
            className="btn-primary mt-3"
          >
            Nhắn Zalo hỗ trợ ({company.zalo})
          </a>
        </div>
      </div>
      <div className="border-t border-white/15">
        <div className="container-page flex flex-col gap-2 py-4 text-xs text-[var(--color-footer-muted)] md:flex-row md:justify-between">
          <p>© 2026 Dolphin Mart – vận hành bởi Dolphin Software</p>
          <a href={company.parentWebsite} target="_blank" rel="noreferrer">
            Website Dolphin Software: {company.parentHost}
          </a>
        </div>
      </div>
    </footer>
  );
}
