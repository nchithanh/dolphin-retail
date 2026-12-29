"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const LINKS = [
  { href: "/policies/", label: "Tổng quan" },
  { href: "/policies/shipping/", label: "Giao hàng" },
  { href: "/policies/returns/", label: "Đổi trả" },
  { href: "/policies/privacy/", label: "Bảo mật" },
  { href: "/policies/company/", label: "Doanh nghiệp" },
];

export function PolicyShell({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="container-page min-w-0 py-8">
      <p className="eyebrow">Chính sách & hỗ trợ</p>
      <h1 className="headline mt-2 text-[22px] md:text-[28px]">{title}</h1>
      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Các trang chính sách">
        {LINKS.map((link) => {
          const active = pathname === link.href || pathname === link.href.replace(/\/$/, "");
          return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 items-center border px-3 text-sm font-semibold",
                active
                  ? "border-brand bg-tint text-brand-deep"
                  : "border-[var(--color-control-border)] bg-white",
              )}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>
      <article className="surface mt-6 space-y-4 p-5 text-sm leading-7 text-muted md:p-8">
        {children}
      </article>
    </div>
  );
}
