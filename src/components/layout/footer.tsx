"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { company, FREE_SHIPPING_THRESHOLD } from "@/data/company";
import { useCompare } from "@/context/compare-context";
import { cn } from "@/lib/cn";
import { formatVnd } from "@/lib/format";

const LINK = "inline-flex min-h-11 items-center hover:text-white hover:underline active:text-[var(--color-brand-border)]";

const POLICY_LINKS: { href: string; label: string; note?: string }[] = [
  {
    href: "/policies/shipping/",
    label: "Chính sách vận chuyển",
    note: `miễn phí từ ${formatVnd(FREE_SHIPPING_THRESHOLD)}`,
  },
  { href: "/policies/returns/", label: "Chính sách đổi trả" },
  { href: "/policies/#dat-ho-quoc-te", label: "Điều khoản đặt hộ quốc tế" },
  { href: "/orders/", label: "Tra cứu đơn hàng & bảo mật" },
];

const TRACK_LINKS = [
  { href: "/products/?channel=domestic", label: "Hàng có sẵn nội địa", time: "1–3 ngày" },
  { href: "/global-order/", label: "Đặt hộ Amazon & Quốc tế", time: "2–4 tuần" },
  { href: "/sourcing/", label: "Báo giá B2B & Nhà máy", time: "VAT" },
  { href: "/services/", label: "Dịch vụ đối tác Spa & Giáo dục", time: "Nội dung mẫu" },
];

function FooterColumn({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <h2 className="mb-2 text-sm font-bold text-white">{title}</h2>
      {children}
    </div>
  );
}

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
      <div className="shell grid min-w-0 gap-8 py-12 text-sm text-[#E5E3EB] md:grid-cols-2 lg:grid-cols-4">
        <FooterColumn title="Thông tin pháp lý">
          <p className="py-2">{company.legalName}</p>
          <dl className="grid gap-2">
            <div>
              <dt className="inline text-[var(--color-footer-muted)]">Đại diện: </dt>
              <dd className="inline">{company.representative}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--color-footer-muted)]">MST: </dt>
              <dd className="inline">{company.taxCode}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--color-footer-muted)]">ĐKKD: </dt>
              <dd className="inline">{company.businessLicense}</dd>
            </div>
            <div>
              <dt className="inline text-[var(--color-footer-muted)]">Địa chỉ & kho: </dt>
              <dd className="inline">{company.address}</dd>
            </div>
          </dl>
        </FooterColumn>

        <FooterColumn title="Chính sách & hỗ trợ">
          <ul>
            {POLICY_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={LINK}>
                  <span>
                    {item.label}
                    {item.note ? <span className="whitespace-nowrap"> ({item.note})</span> : null}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </FooterColumn>

        <FooterColumn title="4 mảng hoạt động">
          <ul>
            {TRACK_LINKS.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={LINK}>
                  <span>
                    {item.label} <span className="whitespace-nowrap">({item.time})</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </FooterColumn>

        <FooterColumn title="Liên hệ">
          <ul>
            <li>
              <a href={`tel:${company.phone.replace(/\s/g, "")}`} className={LINK}>
                <span>
                  Hotline <span className="whitespace-nowrap">{company.phone}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={company.zaloUrl} target="_blank" rel="noreferrer" className={LINK}>
                <span>
                  Nhắn Zalo <span className="whitespace-nowrap">{company.zalo}</span>
                </span>
              </a>
            </li>
            <li>
              <a href={`mailto:${company.email}`} className={cn(LINK, "break-all")}>
                {company.email}
              </a>
            </li>
            <li className="flex min-h-11 items-center">
              <span>
                <span className="whitespace-nowrap">8:00–21:00</span>, Thứ Hai đến Chủ nhật
              </span>
            </li>
          </ul>
        </FooterColumn>
      </div>
      <div className="border-t border-white/15">
        <div className="shell flex flex-col gap-2 py-4 text-xs text-[var(--color-footer-muted)] md:flex-row md:justify-between">
          <p>© 2026 {company.legalName}</p>
          <a
            href={company.parentWebsite}
            target="_blank"
            rel="noreferrer"
            className="hover:text-white hover:underline"
          >
            Website Dolphin Software: {company.parentHost}
          </a>
        </div>
      </div>
    </footer>
  );
}
