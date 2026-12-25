import Link from "next/link";
import type { ReactNode } from "react";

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
  return (
    <div className="container-page py-8">
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-teal">
        Chính sách & pháp lý
      </p>
      <h1 className="mt-2 text-3xl font-semibold text-navy">{title}</h1>
      <div className="mt-5 flex flex-wrap gap-2">
        {LINKS.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="rounded-full bg-white px-3 py-2 text-sm text-navy ring-1 ring-line"
          >
            {link.label}
          </Link>
        ))}
      </div>
      <article className="surface mt-6 space-y-4 p-5 text-sm leading-7 text-muted md:p-8">
        {children}
      </article>
    </div>
  );
}
